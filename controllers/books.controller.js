// Controller: handles the request, asks the service for data, sends the response
const booksService = require('../services/books.service');

const getAllBooks = (req, res) => {
  const books = booksService.getAllBooks();
  res.status(200).json({ statusCode: 200, data: books, message: 'Success' });
};

const getBookById = (req, res) => {
  const book = booksService.getBookById(req.params.id);
  if (!book) {
    return res.status(404).json({ statusCode: 404, data: null, message: 'Book not found' });
  }
  res.status(200).json({ statusCode: 200, data: book, message: 'Success' });
};

module.exports = { getAllBooks, getBookById };
