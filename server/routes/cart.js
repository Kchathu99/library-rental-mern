const router = require('express').Router();
const Cart = require('../models/Cart');
const Book = require('../models/Book');
const auth = require('../middleware/auth');

const load = (userId) =>
  Cart.findOne({ user: userId }).populate('items.book');

const clean = async (rawItems = []) => {
  // keep only valid items, merge duplicates (same book + format)
  const map = new Map();
  for (const it of rawItems) {
    const id = it.book?._id || it.book;
    const qty = Math.max(parseInt(it.quantity) || 1, 1);
    if (!id || !it.format) continue;
    const book = await Book.findById(id).catch(() => null);
    if (!book || !book.formats.includes(it.format)) continue;
    const key = `${id}|${it.format}`;
    map.set(key, { book: id, format: it.format, quantity: (map.get(key)?.quantity || 0) + qty });
  }
  return [...map.values()];
};

router.use(auth);

router.get('/', async (req, res, next) => {
  try {
    const cart = await load(req.user.id);
    res.json({ items: cart ? cart.items.filter((i) => i.book) : [] });
  } catch (e) { next(e); }
});

// Replace whole cart
router.put('/', async (req, res, next) => {
  try {
    const items = await clean(req.body.items);
    await Cart.findOneAndUpdate({ user: req.user.id }, { items }, { upsert: true });
    const cart = await load(req.user.id);
    res.json({ items: cart.items });
  } catch (e) { next(e); }
});

// Merge guest cart (from localStorage) into saved cart after login
router.post('/merge', async (req, res, next) => {
  try {
    const existing = await Cart.findOne({ user: req.user.id });
    const combined = [...(existing?.items.map((i) => i.toObject()) || []), ...(req.body.items || [])];
    const items = await clean(combined);
    await Cart.findOneAndUpdate({ user: req.user.id }, { items }, { upsert: true });
    const cart = await load(req.user.id);
    res.json({ items: cart.items });
  } catch (e) { next(e); }
});

module.exports = router;
