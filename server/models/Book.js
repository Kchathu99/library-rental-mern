const { Schema, model } = require('mongoose');
module.exports = model('Book', new Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, enum: ['Fiction', 'Non-Fiction', 'Academic', 'Comics'], required: true },
  formats: [{ type: String, enum: ['Hardcover', 'Paperback', 'E-Book'] }],
  availableCopies: { type: Number, required: true, min: 0, default: 0 },
  coverImageId: { type: Schema.Types.ObjectId }, // _id of file in GridFS bucket "covers"
}, { timestamps: true }));
