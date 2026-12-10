// Controller: handles the request, asks the service for data, sends the response
const booksService = require('../services/books.service');

const DEVELOPED_BY = 's226560291';

// Every response has the same shape
const send = (res, statusCode, data, message, errors) => {
  const body = { statusCode, data, message, developedBy: DEVELOPED_BY };
  if (errors && errors.length) body.errors = errors;
  res.status(statusCode).json(body);
};

const handleError = (res, err) => {
  if (err instanceof booksService.BookError) return send(res, err.status, null, err.message, err.errors);
  console.error(err);
  return send(res, 500, null, 'Something went wrong on the server');
};

const getAllBooks = async (req, res) => {
  try {
    send(res, 200, await booksService.getAllBooks(), 'Success');
  } catch (err) {
    handleError(res, err);
  }
};

const getBookById = async (req, res) => {
  try {
    const book = await booksService.getBookById(req.params.id);
    if (!book) return send(res, 404, null, 'Book not found');
    send(res, 200, book, 'Success');
  } catch (err) {
    handleError(res, err);
  }
};

// POST /api/books -> 201 Created | 400 Bad Request | 409 Conflict
const createBook = async (req, res) => {
  try {
    const book = await booksService.createBook(req.body);
    send(res, 201, book, 'Book created');
  } catch (err) {
    handleError(res, err);
  }
};

// PUT /api/books/:id -> 200 OK | 400 Bad Request | 404 Not Found
const updateBook = async (req, res) => {
  try {
    const book = await booksService.updateBook(req.params.id, req.body);
    send(res, 200, book, 'Book updated');
  } catch (err) {
    handleError(res, err);
  }
};

// GET /api/integrity-check42 -> 204 No Content
const integrityCheck = (req, res) => {
  res.set('X-Developed-By', DEVELOPED_BY).status(204).end();
};

module.exports = { getAllBooks, getBookById, createBook, updateBook, integrityCheck, DEVELOPED_BY };
