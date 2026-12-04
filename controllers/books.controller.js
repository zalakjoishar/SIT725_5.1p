// Controller: handles the request, asks the service for data, sends the response
const booksService = require('../services/books.service');

const getAllBooks = async (req, res) => {
  try {
    const books = await booksService.getAllBooks();
    res.status(200).json({ statusCode: 200, data: books, message: 'Success' });
  } catch (err) {
    res.status(500).json({ statusCode: 500, data: null, message: 'Could not load books' });
  }
};

const getBookById = async (req, res) => {
  try {
    const book = await booksService.getBookById(req.params.id);
    if (!book) {
      return res.status(404).json({ statusCode: 404, data: null, message: 'Book not found' });
    }
    res.status(200).json({ statusCode: 200, data: book, message: 'Success' });
  } catch (err) {
    res.status(500).json({ statusCode: 500, data: null, message: 'Could not load book' });
  }
};

module.exports = { getAllBooks, getBookById };
