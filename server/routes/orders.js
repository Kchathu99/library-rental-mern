const router = require('express').Router();
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Book = require('../models/Book');
const Order = require('../models/Order');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { sendRentalEmail } = require('../utils/mailer');

const FEE_PER_BOOK = 2.5; // flat rental fee per book
const RENTAL_DAYS = 14;

router.use(auth);

router.post('/checkout', async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate('items.book');
    if (!cart || !cart.items.length) return res.status(400).json({ message: 'Your cart is empty' });

    // Reserve stock atomically per item; roll back if any fails
    const reserved = [];
    try {
      for (const it of cart.items) {
        if (!it.book) throw new Error('A book in your cart no longer exists');
        if (!it.book.formats.includes(it.format)) throw new Error(`"${it.book.title}" is not available as ${it.format}`);
        const r = await Book.updateOne(
          { _id: it.book._id, availableCopies: { $gte: it.quantity } },
          { $inc: { availableCopies: -it.quantity } }
        );
        if (!r.modifiedCount) throw new Error(`Not enough copies of "${it.book.title}"`);
        reserved.push(it);
      }
    } catch (err) {
      for (const it of reserved) await Book.updateOne({ _id: it.book._id }, { $inc: { availableCopies: it.quantity } });
      return res.status(400).json({ message: err.message });
    }

    const items = cart.items.map((it) => ({
      book: it.book._id, title: it.book.title, author: it.book.author,
      format: it.format, quantity: it.quantity, fee: it.quantity * FEE_PER_BOOK,
    }));
    const orderDate = new Date();
    const dueDate = new Date(orderDate.getTime() + RENTAL_DAYS * 24 * 60 * 60 * 1000);
    const totalFee = items.reduce((s, i) => s + i.fee, 0);

    const order = await Order.create({ user: req.user.id, items, orderDate, dueDate, totalFee });
    cart.items = [];
    await cart.save();

    let emailSent = true;
    try {
      const user = await User.findById(req.user.id);
      await sendRentalEmail(user, order);
    } catch (e) {
      emailSent = false;
      console.error('Email failed:', e.message);
    }
    res.status(201).json({ order, emailSent });
  } catch (e) { next(e); }
});

router.get('/', async (req, res, next) => {
  try {
    res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Order not found' });
    const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (e) { next(e); }
});

module.exports = router;
