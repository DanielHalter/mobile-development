import { ObjectId } from 'mongodb';

const MAX_TEXT_LENGTH = 1000;

export class ValidationError extends Error {
  constructor(messages) {
    const list = Array.isArray(messages) ? messages : [messages];
    super(list[0] ?? 'Validierungsfehler');
    this.name = 'ValidationError';
    this.statusCode = 400;
    this.messages = list;
  }
}

export class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = 'NotFoundError';
    this.statusCode = 404;
  }
}

function textErrors(value) {
  if (typeof value !== 'string') {
    return ['Der Text muss eine Zeichenkette sein.'];
  }

  const text = value.trim();
  const errors = [];
  if (text.length === 0) {
    errors.push('Der Text darf nicht leer sein.');
  }
  if (text.length > MAX_TEXT_LENGTH) {
    errors.push('Der Text ist zu lang.');
  }
  return errors;
}

function assertObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ValidationError('Die Anfrage muss ein JSON-Objekt sein.');
  }
}

export function readEntryText(body) {
  assertObject(body);
  const errors = textErrors(body.text);
  if (errors.length > 0) {
    throw new ValidationError(errors);
  }
  return body.text.trim();
}

export function readPatch(body) {
  assertObject(body);
  if (!Object.prototype.hasOwnProperty.call(body, 'text')) {
    return {};
  }
  const errors = textErrors(body.text);
  if (errors.length > 0) {
    throw new ValidationError(errors);
  }
  return { text: body.text.trim() };
}

export function readEntryId(value) {
  if (typeof value !== 'string' || !ObjectId.isValid(value)) {
    throw new ValidationError('Die ID ist ungültig.');
  }
  return new ObjectId(value);
}

export function entryNotFound(id) {
  return new NotFoundError(`Eintrag mit ID ${id} wurde nicht gefunden`);
}
