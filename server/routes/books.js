const router = require('express').Router();
const multer = require('multer');
const mongoose = require('mongoose');
const Book = require('../models/Book');
const auth = require('../middleware/auth');
const { getBucket, saveBuffer } = require('../utils/gridfs');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    file.mimetype.startsWith('image/') ? cb(null, true) : cb(new Error('Only image files are allowed')),
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/books?q=&category=&format=&available=true&page=1&limit=10
router.get('/', async (req, res, next) => {
  try {
    const { q, category, format, available } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);

    const filter = {};
    if (q) {
      const r = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ title: r }, { author: r }, { description: r }];
    }
    if (category) filter.category = category;
    if (format) filter.formats = format;
    if (available === 'true') filter.availableCopies = { $gt: 0 };

    const [books, total] = await Promise.all([
      Book.find(filter).sort({ title: 1 }).skip((page - 1) * limit).limit(limit),
      Book.countDocuments(filter),
    ]);
    res.json({ books, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (e) { next(e); }
});

// Stream cover image from GridFS (must be before /:id)
router.get('/cover/:fileId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.fileId)) return res.status(404).end();
    const _id = new mongoose.Types.ObjectId(req.params.fileId);
    const [file] = await getBucket().find({ _id }).toArray();
    if (!file) return res.status(404).end();
    res.set('Content-Type', file.contentType || 'application/octet-stream');
    res.set('Cache-Control', 'public, max-age=86400');
    getBucket().openDownloadStream(_id).on('error', next).pipe(res);
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Book not found' });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (e) { next(e); }
});

// Add a book with cover upload (multipart/form-data, field name "cover")
router.post('/', auth, upload.single('cover'), async (req, res, next) => {
  try {
    const { title, author, description, category, availableCopies } = req.body;
    let formats = req.body.formats || [];
    if (typeof formats === 'string') formats = formats.split(',').map((f) => f.trim()).filter(Boolean);
    let coverImageId;
    if (req.file) coverImageId = await saveBuffer(req.file.buffer, req.file.originalname, req.file.mimetype);
    const book = await Book.create({ title, author, description, category, formats, availableCopies, coverImageId });
    res.status(201).json(book);
  } catch (e) { e.status = e.name === 'ValidationError' ? 400 : e.status; next(e); }
});

module.exports = router;
