const express = require('express');
const mongoose = require('mongoose');
const booksRoutes = require('./routes/books.routes');

const app = express();
const port = process.env.PORT || 3000;

// MongoDB connection (local database, same name used in seed.js)
const MONGODB_URI = 'mongodb://localhost:27017/booksCatalogDB';

// View: static client files
app.use(express.static(__dirname + '/public'));
app.use(express.json());

// API routes
app.use('/api/books', booksRoutes);

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB:', mongoose.connection.name);
    app.listen(port, () => console.log('Books catalog is running on http://localhost:' + port));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB. Is it running?', err.message);
    process.exit(1);
  });

module.exports = app;
