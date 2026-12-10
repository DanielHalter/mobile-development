import 'dotenv/config';
import { fileURLToPath } from 'node:url';

import cors from 'cors';
import express from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

import { closeDatabase, connectDatabase, pingDatabase } from './db.js';
import {
  countEntries,
  createEntry,
  deleteEntry,
  getEntry,
  listEntries,
  patchEntry,
  replaceEntry,
} from './entries.js';
import {
  entryNotFound,
  NotFoundError,
  readEntryId,
  readEntryText,
  readPatch,
  ValidationError,
} from './validate.js';

const port = Number(process.env.PORT) || 3000;
const MAX_LIMIT = 100;

const app = express();
app.set('trust proxy', 1);

app.use(cors({
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
  exposedHeaders: ['X-Total-Count', 'X-API-Version', 'Allow'],
  optionsSuccessStatus: 204,
}));

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'MyJournal API',
      version: '1.0.0',
      description: 'REST-API für Tagebucheinträge. Die Dokumente liegen in MongoDB Atlas.',
    },
    servers: [
      {
        url: 'http://localhost:3000/api/v1',
        description: 'Entwicklungsserver',
      },
    ],
  },
  apis: [fileURLToPath(import.meta.url).replaceAll('\\', '/')],
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(express.json({ limit: '100kb' }));

app.use((request, _response, next) => {
  if (request.path !== '/health' && !request.path.startsWith('/api-docs')) {
    console.log(`${new Date().toISOString()} - ${request.method} ${request.originalUrl}`);
  }
  next();
});

function asyncRoute(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response)).catch(next);
  };
}

function addLinks(entry, request) {
  const baseUrl = `${request.protocol}://${request.get('host')}/api/v1`;
  return {
    ...entry,
    _links: {
      self: `${baseUrl}/entries/${entry.id}`,
      collection: `${baseUrl}/entries`,
    },
  };
}

function readPage(query) {
  const page = Number.parseInt(query.page, 10);
  const limit = Number.parseInt(query.limit, 10);
  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    limit: Number.isInteger(limit) && limit > 0 ? Math.min(limit, MAX_LIMIT) : 10,
  };
}

/**
 * @swagger
 * components:
 *   schemas:
 *     Entry:
 *       type: object
 *       required:
 *         - id
 *         - text
 *         - createdAt
 *       properties:
 *         id:
 *           type: string
 *           description: Die MongoDB-_id als Hex-Zeichenkette
 *         text:
 *           type: string
 *           description: Der Tagebuchtext, bereits ohne Rand-Leerzeichen
 *         createdAt:
 *           type: integer
 *           description: Zeitpunkt in Millisekunden, gesetzt vom Backend
 *         _links:
 *           type: object
 *           properties:
 *             self:
 *               type: string
 *             collection:
 *               type: string
 *       example:
 *         id: 6745d2f5ea3baf96ba553b20
 *         text: Heute zentrale Speicherung ausprobiert
 *         createdAt: 1795262400000
 */

/**
 * @swagger
 * /entries:
 *   get:
 *     summary: Gibt eine Liste der Einträge zurück
 *     description: Neueste Einträge zuerst, mit Paginierung und optionalem Textfilter
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Die Seitennummer, ab 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Einträge pro Seite, standardmässig 10, höchstens 100
 *       - in: query
 *         name: text
 *         schema:
 *           type: string
 *         description: Filter, der Text muss diese Zeichen enthalten
 *     responses:
 *       200:
 *         description: Eine Seite von Einträgen
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Entry'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     pages:
 *                       type: integer
 */
app.get('/api/v1/entries', asyncRoute(async (request, response) => {
  const { page, limit } = readPage(request.query);
  const text = typeof request.query.text === 'string' ? request.query.text : '';
  const { entries, total } = await listEntries({ text, page, limit });

  response.json({
    data: entries.map((entry) => addLinks(entry, request)),
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  });
}));

/**
 * @swagger
 * /entries/{id}:
 *   get:
 *     summary: Einen einzelnen Eintrag abrufen
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Die ID des Eintrags
 *     responses:
 *       200:
 *         description: Der angeforderte Eintrag
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Entry'
 *       400:
 *         description: Die ID ist ungültig
 *       404:
 *         description: Eintrag nicht gefunden
 */
app.get('/api/v1/entries/:id', asyncRoute(async (request, response) => {
  const entry = await getEntry(readEntryId(request.params.id));
  if (!entry) {
    throw entryNotFound(request.params.id);
  }
  response.json(addLinks(entry, request));
}));

/**
 * @swagger
 * /entries:
 *   post:
 *     summary: Einen neuen Eintrag erstellen
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *             properties:
 *               text:
 *                 type: string
 *     responses:
 *       201:
 *         description: Der erstellte Eintrag
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Entry'
 *       400:
 *         description: Validierungsfehler
 */
app.post('/api/v1/entries', asyncRoute(async (request, response) => {
  // express.json() hat den Körper gelesen.
  // text ist eine Zeichenkette, ohne Rand-Leerzeichen, nicht leer, nicht zu lang.
  const text = readEntryText(request.body);
  // id und createdAt setzt das Backend. Die Antwort enthält den gespeicherten Eintrag.
  const entry = await createEntry(text);
  response.status(201).json(addLinks(entry, request));
}));

/**
 * @swagger
 * /entries/{id}:
 *   put:
 *     summary: Den Text eines Eintrags ersetzen
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *             properties:
 *               text:
 *                 type: string
 *     responses:
 *       200:
 *         description: Der aktualisierte Eintrag
 *       400:
 *         description: Validierungsfehler
 *       404:
 *         description: Eintrag nicht gefunden
 */
app.put('/api/v1/entries/:id', asyncRoute(async (request, response) => {
  const id = readEntryId(request.params.id);
  const text = readEntryText(request.body);
  const entry = await replaceEntry(id, text);
  if (!entry) {
    throw entryNotFound(request.params.id);
  }
  response.json(addLinks(entry, request));
}));

/**
 * @swagger
 * /entries/{id}:
 *   patch:
 *     summary: Den Text eines Eintrags ändern
 *     description: Ohne text bleibt der Eintrag unverändert. id und createdAt setzt der Client nicht.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *     responses:
 *       200:
 *         description: Der aktualisierte Eintrag
 *       400:
 *         description: Validierungsfehler
 *       404:
 *         description: Eintrag nicht gefunden
 */
app.patch('/api/v1/entries/:id', asyncRoute(async (request, response) => {
  const id = readEntryId(request.params.id);
  const entry = await patchEntry(id, readPatch(request.body));
  if (!entry) {
    throw entryNotFound(request.params.id);
  }
  response.json(addLinks(entry, request));
}));

/**
 * @swagger
 * /entries/{id}:
 *   delete:
 *     summary: Einen Eintrag löschen
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Eintrag gelöscht
 *       400:
 *         description: Die ID ist ungültig
 *       404:
 *         description: Eintrag nicht gefunden
 */
app.delete('/api/v1/entries/:id', asyncRoute(async (request, response) => {
  const id = readEntryId(request.params.id);
  const deleted = await deleteEntry(id);
  if (!deleted) {
    throw entryNotFound(request.params.id);
  }
  response.status(204).end();
}));

app.head('/api/v1/entries', asyncRoute(async (_request, response) => {
  const total = await countEntries();
  response.set('X-Total-Count', String(total));
  response.set('X-API-Version', '1.0');
  response.status(200).end();
}));

app.options('/api/v1/entries', (_request, response) => {
  response.set('Allow', 'GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS');
  response.status(204).end();
});

app.options('/api/v1/entries/:id', (_request, response) => {
  response.set('Allow', 'GET, PUT, PATCH, DELETE, OPTIONS');
  response.status(204).end();
});

app.get('/health', async (_request, response) => {
  try {
    await pingDatabase();
    response.status(200).json({ ok: true });
  } catch (error) {
    console.error(error);
    response.status(503).json({ ok: false });
  }
});

app.use((_request, response) => {
  response.status(404).json({
    error: 'Not Found',
    message: 'Die angeforderte Route existiert nicht',
  });
});

app.use((error, _request, response, _next) => {
  if (error instanceof ValidationError) {
    response.status(400).json({
      error: 'Validierungsfehler',
      messages: error.messages,
    });
    return;
  }

  if (error instanceof NotFoundError) {
    response.status(404).json({
      error: 'Not Found',
      message: error.message,
    });
    return;
  }

  if (error instanceof SyntaxError && error.status === 400) {
    response.status(400).json({
      error: 'Validierungsfehler',
      messages: ['Die Anfrage enthält kein gültiges JSON.'],
    });
    return;
  }

  if (error.status === 413) {
    response.status(413).json({
      error: 'Die Anfrage ist zu gross.',
      message: 'Die Anfrage ist zu gross.',
    });
    return;
  }

  console.error(error);
  response.status(500).json({
    error: 'Interner Serverfehler',
    message: 'Die Anfrage konnte nicht verarbeitet werden.',
  });
});

async function main() {
  await connectDatabase();

  const server = app.listen(port, '0.0.0.0');
  server.on('error', (error) => {
    console.error('Die API konnte nicht starten.');
    console.error(error.message);
    process.exit(1);
  });
  server.on('listening', () => {
    console.log(`MyJournal-API ist bereit auf Port ${port}.`);
    console.log(`Swagger: http://localhost:${port}/api-docs`);
    console.log('GET     /health');
    console.log('GET     /api/v1/entries');
    console.log('GET     /api/v1/entries/:id');
    console.log('POST    /api/v1/entries');
    console.log('PUT     /api/v1/entries/:id');
    console.log('PATCH   /api/v1/entries/:id');
    console.log('DELETE  /api/v1/entries/:id');
    console.log('HEAD    /api/v1/entries');
    console.log('OPTIONS /api/v1/entries');
  });

  const stop = () => {
    server.close();
    closeDatabase().finally(() => process.exit(0));
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main().catch((error) => {
  console.error('Die API konnte nicht starten.');
  console.error(error.message);
  closeDatabase().finally(() => process.exit(1));
});
