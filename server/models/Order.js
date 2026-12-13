const { Schema, model } = require('mongoose');
module.exports = model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    book: { type: Schema.Types.ObjectId, ref: 'Book' },
    title: String,
    author: String,
    format: String,
    quantity: Number,
    fee: Number,
  }],
  orderDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  totalFee: { type: Number, required: true },
}, { timestamps: true }));
