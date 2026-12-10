import { entriesCollection } from './db.js';

function toEntry(document) {
  return {
    id: document._id.toHexString(),
    text: document.text,
    createdAt: document.createdAt,
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function filterFromText(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return {};
  }
  return { text: { $regex: escapeRegex(trimmed), $options: 'i' } };
}

export async function listEntries({ text, page, limit }) {
  const filter = filterFromText(text);
  const collection = entriesCollection();
  const total = await collection.countDocuments(filter);
  const documents = await collection
    .find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .toArray();

  return {
    entries: documents.map(toEntry),
    total,
  };
}

export async function countEntries() {
  return entriesCollection().countDocuments({});
}

export async function getEntry(id) {
  const document = await entriesCollection().findOne({ _id: id });
  return document ? toEntry(document) : null;
}

export async function createEntry(text) {
  const document = {
    text,
    createdAt: Date.now(),
  };
  const result = await entriesCollection().insertOne(document);
  return toEntry({ ...document, _id: result.insertedId });
}

export async function replaceEntry(id, text) {
  const document = await entriesCollection().findOneAndUpdate(
    { _id: id },
    { $set: { text } },
    { returnDocument: 'after' },
  );
  return document ? toEntry(document) : null;
}

export async function patchEntry(id, fields) {
  if (!Object.prototype.hasOwnProperty.call(fields, 'text')) {
    return getEntry(id);
  }
  return replaceEntry(id, fields.text);
}

export async function deleteEntry(id) {
  const result = await entriesCollection().deleteOne({ _id: id });
  return result.deletedCount === 1;
}
