// Service: all data access and safe-write rules live here (no HTTP code)
const Book = require('../models/book.model');

// Error type the controller turns into an HTTP status
class BookError extends Error {
  constructor(status, message, errors = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

// The body must be a plain JSON object (not an array, null, string, etc.)
const assertPlainObject = (body) => {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new BookError(400, 'Request body must be a JSON object');
  }
};

// Safe writes: only the documented fields are processed; anything else is rejected
const assertOnlyKnownFields = (body, allowed) => {
  const unknown = Object.keys(body).filter((key) => !allowed.includes(key));
  if (unknown.length > 0) {
    throw new BookError(400, `Unknown field(s) not allowed: ${unknown.join(', ')}`,
      unknown.map((field) => ({ field, message: `${field} is not an allowed field` })));
  }
};

// Copy only the allowed fields into a new object (never pass req.body straight to the database)
const pick = (body, fields) => fields.reduce((out, key) => {
  if (Object.prototype.hasOwnProperty.call(body, key)) out[key] = body[key];
  return out;
}, {});

// Turn a Mongoose validation error into a list of { field, message }
const toValidationError = (err) => {
  const errors = Object.values(err.errors).map((e) => ({
    field: e.path,
    message: e.kind === 'Decimal128' || e.name === 'CastError'
      ? `${e.path} has the wrong type (${e.path === 'price' ? 'expected a number or numeric string' : `expected ${e.kind === 'Number' ? 'a number' : 'text'}`})`
      : e.message,
  }));
  return new BookError(400, 'Validation failed', errors);
};

const handleWriteError = (err) => {
  if (err instanceof BookError) throw err;
  if (err.name === 'ValidationError') throw toValidationError(err);
  if (err.name === 'StrictModeError') throw new BookError(400, err.message);
  if (err.code === 11000) throw new BookError(409, 'A book with this id already exists');
  throw err;
};

// ---------- Reads ----------
const getAllBooks = () => Book.find().sort({ id: 1 });

const getBookById = (id) => Book.findOne({ id });

// ---------- Safe writes ----------
const createBook = async (body) => {
  try {
    assertPlainObject(body);
    assertOnlyKnownFields(body, Book.WRITABLE_FIELDS);
    const book = new Book(pick(body, Book.WRITABLE_FIELDS));
    await book.validate(); // schema rules run before any database write

    if (await Book.exists({ id: book.id })) {
      throw new BookError(409, `A book with id "${book.id}" already exists`);
    }
    return await book.save(); // the unique index also guards against a race (E11000 -> 409)
  } catch (err) {
    return handleWriteError(err);
  }
};

const updateBook = async (id, body) => {
  try {
    assertPlainObject(body);
    assertOnlyKnownFields(body, Book.WRITABLE_FIELDS);

    // id is immutable: it is taken from the URL, and a different id in the body is rejected
    if (Object.prototype.hasOwnProperty.call(body, 'id') && body.id !== id) {
      throw new BookError(400, 'id is immutable and cannot be changed',
        [{ field: 'id', message: 'id cannot be changed' }]);
    }

    const book = await Book.findOne({ id });
    if (!book) throw new BookError(404, `Book with id "${id}" not found`);

    // PUT replaces the whole record, so every editable field must be supplied
    const editable = Book.WRITABLE_FIELDS.filter((field) => field !== 'id');
    const missing = editable.filter((field) => !Object.prototype.hasOwnProperty.call(body, field));
    if (missing.length > 0) {
      throw new BookError(400, 'Validation failed',
        missing.map((field) => ({ field, message: `${field} is required` })));
    }

    book.set(pick(body, editable));
    await book.validate(); // same schema rules as create
    return await book.save();
  } catch (err) {
    return handleWriteError(err);
  }
};

module.exports = { getAllBooks, getBookById, createBook, updateBook, BookError };
