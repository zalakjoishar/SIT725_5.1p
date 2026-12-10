const mongoose = require('mongoose');

// ---------------------------------------------------------------------------
// Validation rules (enforced on the server by Mongoose for every create/update)
// ---------------------------------------------------------------------------
const CURRENT_YEAR = () => new Date().getFullYear();
const MIN_YEAR = 1450; // first printed books (Gutenberg press, c. 1450)
const MIN_PRICE = 0.01;
const MAX_PRICE = 999.99;

// Genres the catalogue supports (includes the five seeded genres and "Other")
const GENRES = [
  'Science Fiction', 'Fantasy', 'Classic', 'Historical Fiction', 'Mystery',
  'Thriller', 'Romance', 'Horror', 'Non-Fiction', 'Biography', 'Poetry',
  'Young Adult', 'Children', 'Other',
];

// Decimal128 cast: only accept a string or a number that looks like money.
// Anything else (boolean, object, array, "abc") is a type error.
const castPrice = (value) => {
  if (value instanceof mongoose.Types.Decimal128) return value; // from seed.js or the database
  if (typeof value !== 'string' && typeof value !== 'number') {
    throw new Error('price must be a string or number');
  }
  const text = String(value).trim();
  if (!/^-?\d+(\.\d+)?$/.test(text)) throw new Error('price must be numeric');
  return mongoose.Types.Decimal128.fromString(text);
};

const bookSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      cast: false, // no silent type conversion: 123 is NOT turned into "123"
      required: [true, 'id is required'],
      unique: true,
      immutable: true, // can never be changed after the book is created
      trim: true,
      minlength: [2, 'id must be at least 2 characters'],
      maxlength: [20, 'id must be at most 20 characters'],
      match: [/^b[0-9]+$/, 'id must be the letter "b" followed by digits (e.g. b6)'],
    },
    title: {
      type: String,
      cast: false,
      required: [true, 'title is required'],
      trim: true,
      minlength: [1, 'title must not be empty'],
      maxlength: [200, 'title must be at most 200 characters'],
    },
    author: {
      type: String,
      cast: false,
      required: [true, 'author is required'],
      trim: true,
      minlength: [2, 'author must be at least 2 characters'],
      maxlength: [100, 'author must be at most 100 characters'],
      // letters in any language (e.g. "Brontë"), spaces, full stops, apostrophes and hyphens
      match: [/^[\p{L}][\p{L}\s.'’-]*$/u, 'author may only contain letters, spaces, full stops, apostrophes and hyphens'],
    },
    year: {
      type: Number,
      cast: false, // "2020" (a string) is rejected, not converted
      required: [true, 'year is required'],
      min: [MIN_YEAR, `year must be ${MIN_YEAR} or later`],
      validate: [
        { validator: Number.isInteger, message: 'year must be a whole number' },
        {
          validator: (value) => value <= CURRENT_YEAR(),
          message: (props) => `year cannot be in the future (got ${props.value}, current year is ${CURRENT_YEAR()})`,
        },
      ],
    },
    genre: {
      type: String,
      cast: false,
      required: [true, 'genre is required'],
      trim: true,
      enum: { values: GENRES, message: `genre must be one of: ${GENRES.join(', ')}` },
    },
    summary: {
      type: String,
      cast: false,
      required: [true, 'summary is required'],
      trim: true,
      minlength: [20, 'summary must be at least 20 characters'],
      maxlength: [1000, 'summary must be at most 1000 characters'],
    },
    price: {
      type: mongoose.Schema.Types.Decimal128, // AUD, stored exactly (no floating-point rounding)
      cast: castPrice,
      required: [true, 'price is required'],
      validate: [
        {
          validator: (value) => /^\d+(\.\d{1,2})?$/.test(value.toString()),
          message: 'price must be a positive amount with at most 2 decimal places (e.g. 19.99)',
        },
        {
          validator: (value) => {
            const amount = parseFloat(value.toString());
            return amount >= MIN_PRICE && amount <= MAX_PRICE;
          },
          message: `price must be between ${MIN_PRICE} and ${MAX_PRICE} AUD`,
        },
      ],
    },
  },
  {
    strict: 'throw', // any field not in the schema throws instead of being silently ignored
    versionKey: false,
    toJSON: {
      // Decimal128 is sent to the client as a plain string such as "29.99"
      transform: (doc, ret) => {
        ret.price = ret.price ? ret.price.toString() : null;
        delete ret._id;
        delete ret.__v; // left over on books seeded in 5.2C
        return ret;
      },
    },
  }
);

const Book = mongoose.model('Book', bookSchema);

// Fields a client is allowed to send when creating / updating a book
Book.WRITABLE_FIELDS = ['id', 'title', 'author', 'year', 'genre', 'summary', 'price'];
Book.GENRES = GENRES;

module.exports = Book;
