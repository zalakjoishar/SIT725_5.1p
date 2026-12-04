# Shelf – Books Catalogue (MVC + MongoDB) – SIT725 Task 5.2C

Read-only Books catalogue built with **Node.js + Express** in the Week 5 **MVC** layout, with the data
stored in a **local MongoDB** database through **Mongoose**. The client is vanilla HTML/CSS/JS.

## Run it

1. Start MongoDB locally (MongoDB Community Server on `localhost:27017`).
2. Install, seed and start:

```bash
npm install
npm run seed
npm start
```

3. Open http://localhost:3000 and click **Get all books**.

Database: `booksCatalogDB`, collection `books` (URI hardcoded in `server.js` and `seed.js`).

## Book schema (`models/book.model.js`)

`id` (String), `title` (String), `author` (String), `year` (Number), `genre` (String),
`summary` (String), `price` (**Decimal128**, AUD). The price is converted to a string such as `"29.99"` when sent as JSON.

## API

| Method | Route | Controller |
|---|---|---|
| GET | `/api/books` | `getAllBooks` |
| GET | `/api/books/:id` | `getBookById` (404 if not found) |

## Structure

```
books-catalog/
├── server.js                        # Express app, MongoDB connection, mounts /api/books
├── seed.js                          # npm run seed: inserts the 5 books (with AUD prices)
├── models/book.model.js             # Mongoose schema (price as Decimal128)
├── services/books.service.js        # Queries MongoDB through the model
├── controllers/books.controller.js  # Handles requests and responses
├── routes/books.routes.js           # Routes only, no logic
└── public/                          # index.html, css/styles.css, js/scripts.js
```
