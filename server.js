const express = require('express');
const mongoose = require('mongoose');
const booksRoutes = require('./routes/books.routes');
const booksController = require('./controllers/books.controller');

const app = express();
const port = process.env.PORT || 3000;

// MongoDB connection (local database, same name used in seed.js)
const MONGODB_URI = 'mongodb://localhost:27017/booksCatalogDB';

// View: static client files
app.use(express.static(__dirname + '/public'));

// Only accept JSON bodies up to 10 KB
app.use(express.json({ limit: '10kb' }));

// API routes
app.get('/api/integrity-check42', booksController.integrityCheck);
app.use('/api/books', booksRoutes);

// Malformed JSON, or a body that is too large -> 400 / 413 instead of an HTML error page
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ statusCode: 400, data: null, message: 'Request body is not valid JSON', developedBy: booksController.DEVELOPED_BY });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ statusCode: 413, data: null, message: 'Request body is too large', developedBy: booksController.DEVELOPED_BY });
  }
  next(err);
});

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB:', mongoose.connection.name);
    await mongoose.model('Book').syncIndexes(); // make sure the unique index on id exists
    app.listen(port, () => console.log('Books catalog is running on http://localhost:' + port));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB. Is it running?', err.message);
    process.exit(1);
  });

module.exports = app;
