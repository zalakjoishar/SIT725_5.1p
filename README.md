# Shelf – Books Catalogue (MVC + MongoDB + Safe Writes) – SIT725 Task 5.3D

Read-only Books catalogue from 5.2C, extended with **server-side validation** (Mongoose schema rules)
and **safe-write** endpoints for creating and updating books.

## Run it

1. Make sure MongoDB is running locally (`localhost:27017`).
2. Install, seed and start:

```bash
npm install
npm run seed
npm start
```

3. In a **second** terminal, run the validation tests (Node.js 18+):

```bash
node validation-tests.js
```

The tests create some test books each run. Run `npm run seed` again afterwards to reset the database to the five original books.

## Endpoints

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/books` | 200 + all books | 500 |
| GET | `/api/books/:id` | 200 + one book | 404 |
| POST | `/api/books` | **201** + created book | **400** validation / unknown field / bad JSON, **409** duplicate id |
| PUT | `/api/books/:id` | **200** + updated book | **400** validation / unknown field / id change, **404** not found |
| GET | `/api/integrity-check42` | **204** No Content | – |

JSON responses: `{ statusCode, data, message, developedBy: "s226560291", errors?: [{ field, message }] }`

## Validation rules (`models/book.model.js`)

| Field | Rules |
|---|---|
| id | required, string, `b` + digits, 2–20 chars, unique, immutable |
| title | required, string, trimmed, 1–200 chars |
| author | required, string, trimmed, 2–100 chars, letters (any language), spaces, `.` `'` `-` only |
| year | required, integer, 1450 to the current year |
| genre | required, string, one of the allowed genres |
| summary | required, string, trimmed, 20–1000 chars |
| price | required, Decimal128 (AUD), 0.01–999.99, max 2 decimal places |

All string/number fields use `cast: false` (no silent type conversion) and the schema uses `strict: 'throw'`.

## Structure

```
books-catalog/
├── server.js                        # Express app, MongoDB connection, routes, JSON error handler
├── seed.js                          # npm run seed: the 5 books from 5.1P with AUD prices
├── validation-tests.js              # Mandatory test script (73 tests)
├── models/book.model.js             # Schema + validation rules
├── services/books.service.js        # Reads + safe writes (field whitelist, immutability, 409/404)
├── controllers/books.controller.js  # HTTP status codes and response shape
├── routes/books.routes.js           # Routes only, no logic
└── public/                          # Shelf UI (vanilla HTML/CSS/JS)
```
