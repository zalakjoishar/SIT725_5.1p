// Service: reads books from MongoDB through the Book model (no hardcoded data here)
const Book = require('../models/book.model');

const getAllBooks = () => Book.find().sort({ id: 1 });

const getBookById = (id) => Book.findOne({ id });

module.exports = { getAllBooks, getBookById };
