const { Schema, model } = require('mongoose');
module.exports = model('Cart', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  items: [{
    book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
    format: { type: String, required: true },
    quantity: { type: Number, min: 1, default: 1 },
  }],
}, { timestamps: true }));
