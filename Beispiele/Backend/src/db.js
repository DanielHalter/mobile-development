import { MongoClient } from 'mongodb';

const DATABASE_NAME = 'myjournal_demo';
const COLLECTION_NAME = 'entries';

let client;
let entries;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'MONGODB_URI fehlt. Der Datenbankzugang gehört in die Umgebung des Backends.',
    );
  }

  client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();

  const database = client.db(DATABASE_NAME);
  await database.command({ ping: 1 });
  entries = database.collection(COLLECTION_NAME);
  await entries.createIndex({ createdAt: -1, _id: -1 });
}

export function entriesCollection() {
  if (!entries) {
    throw new Error('Keine Verbindung zu MongoDB Atlas.');
  }
  return entries;
}

export async function pingDatabase() {
  if (!client) {
    throw new Error('Keine Verbindung zu MongoDB Atlas.');
  }
  await client.db(DATABASE_NAME).command({ ping: 1 });
}

export async function closeDatabase() {
  if (client) {
    await client.close();
  }
}
