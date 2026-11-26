const express = require('express');
const booksRoutes = require('./routes/books.routes');

const app = express();
const port = process.env.PORT || 3000;

// View: static client files
app.use(express.static(__dirname + '/public'));
app.use(express.json());

// API routes
app.use('/api/books', booksRoutes);

app.listen(port, () => {
  console.log('Books catalog is running on http://localhost:' + port);
});
