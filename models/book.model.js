const mongoose = require('mongoose');

// Book schema: same fields as Task 5.1P, plus the price in AUD stored as Decimal128
const bookSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    genre: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    price: { type: mongoose.Schema.Types.Decimal128, required: true }, // AUD
  },
  {
    // Decimal128 is sent to the client as a plain string such as "29.99"
    toJSON: {
      transform: (doc, ret) => {
        ret.price = ret.price ? ret.price.toString() : null;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Book', bookSchema);
