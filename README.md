# Books Catalog – SIT725 Task 5.1P

A minimal read-only Books catalog built with **Node.js + Express** using the **MVC** structure,
and a vanilla HTML/CSS/JS client.

## Run it

```bash
npm install
npm start
```

Open http://localhost:3000

## API

| Method | Route | Controller |
|---|---|---|
| GET | `/api/books` | `getAllBooks` |
| GET | `/api/books/:id` | `getBookById` (404 if not found) |

## Structure

```
books-catalog/
├── server.js                    # Express app: static files + mounts /api/books
├── routes/books.routes.js       # Routes only, no logic
├── controllers/books.controller.js  # Handles requests and responses
├── services/books.service.js    # In-memory books array (data / model)
└── public/
    ├── index.html               # View
    ├── css/styles.css
    └── js/scripts.js            # fetch('/api/books') and render title + author
```
