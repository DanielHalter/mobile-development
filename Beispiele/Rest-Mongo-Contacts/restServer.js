require('dotenv').config();

const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { MongoClient } = require('mongodb');

const DATABASE_NAME = 'mobile_demo';
const COLLECTION_NAME = 'contacts';

const app = express();
app.use(cors());

// Swagger Definition
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Kontakte API',
            version: '1.0.0',
            description: 'Eine REST API für die Verwaltung von Kontakten. Die Dokumente liegen in MongoDB, Datenbank mobile_demo, Collection contacts.',
            contact: {
                name: 'API Support',
                email: 'support@example.com'
            }
        },
        servers: [
            {
                url: 'http://localhost:3000/api/v1',
                description: 'Entwicklungsserver'
            }
        ]
    },
    apis: ['./restServer.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Middleware
app.use(express.json());
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

/**
 * @swagger
 * components:
 *   schemas:
 *     Contact:
 *       type: object
 *       required:
 *         - firstName
 *         - lastName
 *         - email
 *       properties:
 *         id:
 *           type: integer
 *           description: Die ID des Kontakts
 *         firstName:
 *           type: string
 *           description: Der Vorname des Kontakts
 *         lastName:
 *           type: string
 *           description: Der Nachname des Kontakts
 *         email:
 *           type: string
 *           format: email
 *           description: Die E-Mail-Adresse des Kontakts
 *         phone:
 *           type: string
 *           description: Die Telefonnummer des Kontakts
 *       example:
 *         id: 1
 *         firstName: Max
 *         lastName: Mustermann
 *         email: max@example.com
 *         phone: "+49123456789"
 */

let client;
let contacts;

const SAMPLE_CONTACTS = [
    { _id: 1, firstName: "Max", lastName: "Mustermann", email: "max@example.com", phone: "+49123456789" },
    { _id: 2, firstName: "Erika", lastName: "Musterfrau", email: "erika@example.com", phone: "+49987654321" }
];

function contactsCollection() {
    if (!contacts) {
        throw new Error('Keine Verbindung zu MongoDB Atlas.');
    }
    return contacts;
}

function toContact(document) {
    const contact = {
        id: document._id,
        firstName: document.firstName,
        lastName: document.lastName,
        email: document.email
    };
    if (typeof document.phone === 'string') {
        contact.phone = document.phone;
    }
    return contact;
}

function contactFields(body) {
    const fields = {
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email
    };
    if (body.phone !== undefined) {
        fields.phone = body.phone;
    }
    return fields;
}

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function seedIfEmpty() {
    const count = await contactsCollection().countDocuments();
    if (count > 0) {
        return;
    }
    await contactsCollection().insertMany(SAMPLE_CONTACTS);
}

async function nextId() {
    const newest = await contactsCollection().find().sort({ _id: -1 }).limit(1).next();
    if (!newest) {
        return 1;
    }
    return newest._id + 1;
}

async function connectDatabase() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('MONGODB_URI fehlt. Der Datenbankzugang gehört in die Umgebung des Backends.');
    }

    client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await client.connect();

    const database = client.db(DATABASE_NAME);
    await database.command({ ping: 1 });
    contacts = database.collection(COLLECTION_NAME);
    await seedIfEmpty();
}

// Hilfsfunktionen
const validateContact = (contact) => {
    const errors = [];
    if (!contact.firstName) errors.push("firstName ist erforderlich");
    if (!contact.lastName) errors.push("lastName ist erforderlich");
    if (!contact.email) errors.push("email ist erforderlich");
    if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
        errors.push("Ungültiges Email-Format");
    }
    return errors;
};

const addHATEOASLinks = (contact, req) => {
    const baseUrl = `${req.protocol}://${req.get('host')}/api/v1`;
    return {
        ...contact,
        _links: {
            self: `${baseUrl}/contacts/${contact.id}`,
            collection: `${baseUrl}/contacts`
        }
    };
};

function sendError(res, error) {
    res.status(500).json({
        error: "Interner Serverfehler",
        message: error.message
    });
}

/**
 * @swagger
 * /contacts:
 *   get:
 *     summary: Gibt eine Liste aller Kontakte zurück
 *     description: Ruft alle Kontakte ab mit optionaler Paginierung und Filterung
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Die Seitennummer für die Paginierung
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Anzahl der Einträge pro Seite
 *       - in: query
 *         name: lastName
 *         schema:
 *           type: string
 *         description: Filter nach Nachname
 *     responses:
 *       200:
 *         description: Eine Liste von Kontakten
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Contact'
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
app.get('/api/v1/contacts', async (req, res) => {
    try {
        const filter = {};
        if (typeof req.query.lastName === 'string' && req.query.lastName) {
            filter.lastName = { $regex: escapeRegex(req.query.lastName), $options: 'i' };
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const startIndex = (page - 1) * limit;
        const total = await contactsCollection().countDocuments(filter);
        const documents = await contactsCollection()
            .find(filter)
            .sort({ _id: 1 })
            .skip(startIndex)
            .limit(limit)
            .toArray();

        res.json({
            data: documents.map((document) => addHATEOASLinks(toContact(document), req)),
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        sendError(res, error);
    }
});

/**
 * @swagger
 * /contacts/{id}:
 *   get:
 *     summary: Einen einzelnen Kontakt abrufen
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Die ID des Kontakts
 *     responses:
 *       200:
 *         description: Der angeforderte Kontakt
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contact'
 *       404:
 *         description: Kontakt nicht gefunden
 */
app.get('/api/v1/contacts/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const document = Number.isInteger(id)
            ? await contactsCollection().findOne({ _id: id })
            : null;
        if (!document) {
            return res.status(404).json({
                error: "Not Found",
                message: `Kontakt mit ID ${req.params.id} wurde nicht gefunden`
            });
        }
        res.json(addHATEOASLinks(toContact(document), req));
    } catch (error) {
        sendError(res, error);
    }
});

/**
 * @swagger
 * /contacts:
 *   post:
 *     summary: Einen neuen Kontakt erstellen
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Contact'
 *     responses:
 *       201:
 *         description: Der erstellte Kontakt
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contact'
 *       400:
 *         description: Validierungsfehler
 */
app.post('/api/v1/contacts', async (req, res) => {
    try {
        const errors = validateContact(req.body);
        if (errors.length > 0) {
            return res.status(400).json({
                error: "Validierungsfehler",
                messages: errors
            });
        }

        const newContact = {
            _id: await nextId(),
            ...contactFields(req.body)
        };
        await contactsCollection().insertOne(newContact);
        res.status(201).json(addHATEOASLinks(toContact(newContact), req));
    } catch (error) {
        sendError(res, error);
    }
});

/**
 * @swagger
 * /contacts/{id}:
 *   put:
 *     summary: Einen Kontakt vollständig aktualisieren
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Die ID des zu aktualisierenden Kontakts
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Contact'
 *     responses:
 *       200:
 *         description: Der aktualisierte Kontakt
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contact'
 *       404:
 *         description: Kontakt nicht gefunden
 *       400:
 *         description: Validierungsfehler
 */
app.put('/api/v1/contacts/:id', async (req, res) => {
    try {
        const errors = validateContact(req.body);
        if (errors.length > 0) {
            return res.status(400).json({
                error: "Validierungsfehler",
                messages: errors
            });
        }

        const id = parseInt(req.params.id);
        const result = Number.isInteger(id)
            ? await contactsCollection().replaceOne({ _id: id }, { _id: id, ...contactFields(req.body) })
            : null;
        if (!result || result.matchedCount === 0) {
            return res.status(404).json({
                error: "Not Found",
                message: `Kontakt mit ID ${req.params.id} wurde nicht gefunden`
            });
        }

        const document = await contactsCollection().findOne({ _id: id });
        res.json(addHATEOASLinks(toContact(document), req));
    } catch (error) {
        sendError(res, error);
    }
});

/**
 * @swagger
 * /contacts/{id}:
 *   patch:
 *     summary: Einen Kontakt teilweise aktualisieren
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Die ID des zu aktualisierenden Kontakts
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Der aktualisierte Kontakt
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Contact'
 *       404:
 *         description: Kontakt nicht gefunden
 *       400:
 *         description: Validierungsfehler
 */
app.patch('/api/v1/contacts/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const document = Number.isInteger(id)
            ? await contactsCollection().findOne({ _id: id })
            : null;
        if (!document) {
            return res.status(404).json({
                error: "Not Found",
                message: `Kontakt mit ID ${req.params.id} wurde nicht gefunden`
            });
        }

        const merged = {
            ...toContact(document),
            ...req.body,
            id
        };
        const errors = validateContact(merged);
        if (errors.length > 0) {
            return res.status(400).json({
                error: "Validierungsfehler",
                messages: errors
            });
        }

        await contactsCollection().replaceOne({ _id: id }, { _id: id, ...contactFields(merged) });
        res.json(addHATEOASLinks(toContact({ _id: id, ...contactFields(merged) }), req));
    } catch (error) {
        sendError(res, error);
    }
});

/**
 * @swagger
 * /contacts/{id}:
 *   delete:
 *     summary: Einen Kontakt löschen
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Die ID des zu löschenden Kontakts
 *     responses:
 *       204:
 *         description: Kontakt erfolgreich gelöscht
 *       404:
 *         description: Kontakt nicht gefunden
 */
app.delete('/api/v1/contacts/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const result = Number.isInteger(id)
            ? await contactsCollection().deleteOne({ _id: id })
            : null;
        if (!result || result.deletedCount === 0) {
            return res.status(404).json({
                error: "Not Found",
                message: `Kontakt mit ID ${req.params.id} wurde nicht gefunden`
            });
        }

        res.status(204).send();
    } catch (error) {
        sendError(res, error);
    }
});

// HEAD /api/v1/contacts - Metadaten der Kontakte abrufen
app.head('/api/v1/contacts', async (req, res) => {
    try {
        const total = await contactsCollection().countDocuments();
        res.set('X-Total-Count', total.toString());
        res.set('X-API-Version', '1.0');
        res.send();
    } catch (error) {
        sendError(res, error);
    }
});

// OPTIONS /api/v1/contacts - Verfügbare HTTP-Methoden anzeigen
app.options('/api/v1/contacts', (req, res) => {
    res.set('Allow', 'GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS');
    res.status(204).send();
});

// Fehlerbehandlung für nicht existierende Routen
app.use((req, res) => {
    res.status(404).json({
        error: "Not Found",
        message: "Die angeforderte Route existiert nicht"
    });
});

const PORT = process.env.PORT || 3000;

async function main() {
    await connectDatabase();

    const server = app.listen(PORT, () => {
        console.log(`REST-API mit MongoDB läuft auf http://localhost:${PORT}`);
        console.log(`Datenbank ${DATABASE_NAME}, Collection ${COLLECTION_NAME}.`);
        console.log('Die App aus Beispiele/Rest/App liest die Kontakte über die Expo-Verbindung.');
        console.log(`Swagger: http://localhost:${PORT}/api-docs`);
        console.log('');
        console.log('Verfügbare Endpunkte:');
        console.log('GET     /api/v1/contacts');
        console.log('GET     /api/v1/contacts/:id');
        console.log('POST    /api/v1/contacts');
        console.log('PUT     /api/v1/contacts/:id');
        console.log('PATCH   /api/v1/contacts/:id');
        console.log('DELETE  /api/v1/contacts/:id');
        console.log('HEAD    /api/v1/contacts');
        console.log('OPTIONS /api/v1/contacts');
    });

    const stop = () => {
        server.close();
        if (client) {
            client.close().finally(() => process.exit(0));
            return;
        }
        process.exit(0);
    };
    process.on('SIGINT', stop);
    process.on('SIGTERM', stop);
}

main().catch((error) => {
    console.error('Die API konnte nicht starten.');
    console.error(error.message);
    if (client) {
        client.close().finally(() => process.exit(1));
        return;
    }
    process.exit(1);
});
