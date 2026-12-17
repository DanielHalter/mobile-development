import cors from 'cors';
import express from 'express';

const port = Number(process.env.PORT) || 3000;

const tours = [
  {
    id: 'a1',
    title: 'Waldrunde',
    description:
      'Die Waldrunde startet beim Bahnhof Luzern und führt in den nahen Wald. Der Weg ist breit, stellenweise wurzelig und nach Regen rutschig. Unterwegs gibt es zwei Bänke und eine Aussicht auf den See. Die Runde dauert zu Fuss etwa eine Stunde. Wer früher umkehrt, bleibt auf demselben Weg. Dieser Text ist länger als ein Handybildschirm. Unter der Beschreibung liegen Foto und Route.',
    photoUri: null,
    points: [],
  },
];

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/tours', (_request, response) => {
  response.json(tours);
});

app.post('/tours', (request, response) => {
  const tour = {
    id: typeof request.body?.id === 'string' ? request.body.id : String(Date.now()),
    title: request.body?.title,
    description: typeof request.body?.description === 'string' ? request.body.description : '',
    photoUri: request.body?.photoUri ?? null,
    points: Array.isArray(request.body?.points) ? request.body.points : [],
  };
  tours.unshift(tour);
  response.status(200).json(tour);
});

app.listen(port, () => {
  console.log(`TrailScout-API auf Port ${port}.`);
});
