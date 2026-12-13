require("dotenv").config();
const mongoose = require("mongoose");
const Book = require("./models/Book");
const { saveBuffer } = require("./utils/gridfs");

const ALL = ["Hardcover", "Paperback", "E-Book"];
const books = [
  // Fiction
  [
    "The Great Gatsby",
    "F. Scott Fitzgerald",
    "A novel of love, wealth and illusion in the Jazz Age.",
    "Fiction",
    ALL,
    5,
  ],
  [
    "1984",
    "George Orwell",
    "A dystopian story of surveillance and control.",
    "Fiction",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "To Kill a Mockingbird",
    "Harper Lee",
    "A young girl witnesses injustice in the American South.",
    "Fiction",
    ["Hardcover", "Paperback"],
    3,
  ],
  [
    "Pride and Prejudice",
    "Jane Austen",
    "Elizabeth Bennet navigates manners, family and romance.",
    "Fiction",
    ALL,
    6,
  ],
  [
    "The Hobbit",
    "J.R.R. Tolkien",
    "Bilbo Baggins joins a quest to reclaim a dragon-held treasure.",
    "Fiction",
    ["Hardcover", "Paperback"],
    0,
  ],
  [
    "Dune",
    "Frank Herbert",
    "Politics, prophecy and survival on the desert planet Arrakis.",
    "Fiction",
    ALL,
    4,
  ],
  // Non-Fiction
  [
    "Steve Jobs",
    "Walter Isaacson",
    "Biography of the Apple co-founder based on many interviews.",
    "Non-Fiction",
    ["Hardcover", "E-Book"],
    3,
  ],
  [
    "Atomic Habits",
    "James Clear",
    "A self-help guide to building good habits with small changes.",
    "Non-Fiction",
    ALL,
    8,
  ],
  [
    "Sapiens",
    "Yuval Noah Harari",
    "A brief history of humankind from the Stone Age to today.",
    "Non-Fiction",
    ["Paperback", "E-Book"],
    5,
  ],
  [
    "Educated",
    "Tara Westover",
    "Memoir of growing up isolated and finding education.",
    "Non-Fiction",
    ["Hardcover", "Paperback"],
    2,
  ],
  [
    "The Diary of a Young Girl",
    "Anne Frank",
    "The wartime diary of a teenager in hiding.",
    "Non-Fiction",
    ["Paperback"],
    4,
  ],
  [
    "Becoming",
    "Michelle Obama",
    "Memoir of the former First Lady of the United States.",
    "Non-Fiction",
    ["Hardcover", "E-Book"],
    0,
  ],
  // Academic
  [
    "Introduction to Algorithms",
    "Thomas H. Cormen",
    "Comprehensive university textbook on algorithms.",
    "Academic",
    ["Hardcover", "E-Book"],
    5,
  ],
  [
    "Clean Code",
    "Robert C. Martin",
    "A handbook of agile software craftsmanship.",
    "Academic",
    ["Paperback", "E-Book"],
    6,
  ],
  [
    "Campbell Biology",
    "Lisa Urry et al.",
    "Standard undergraduate biology textbook.",
    "Academic",
    ["Hardcover"],
    3,
  ],
  [
    "Calculus: Early Transcendentals",
    "James Stewart",
    "Widely used calculus textbook with worked examples.",
    "Academic",
    ["Hardcover", "E-Book"],
    4,
  ],
  [
    "Operating System Concepts",
    "Abraham Silberschatz",
    "Core principles of modern operating systems.",
    "Academic",
    ["Hardcover", "Paperback"],
    2,
  ],
  // Comics
  [
    "Watchmen",
    "Alan Moore",
    "A landmark graphic novel deconstructing superheroes.",
    "Comics",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "Maus",
    "Art Spiegelman",
    "A graphic memoir about the Holocaust, told with animal characters.",
    "Comics",
    ["Paperback"],
    4,
  ],
  [
    "Saga, Vol. 1",
    "Brian K. Vaughan",
    "Space opera about two lovers from warring worlds.",
    "Comics",
    ["Paperback", "E-Book"],
    5,
  ],
  [
    "Persepolis",
    "Marjane Satrapi",
    "A graphic memoir of growing up during the Iranian Revolution.",
    "Comics",
    ["Paperback", "Hardcover"],
    3,
  ],
];

const COLORS = {
  Fiction: "#3b5b92",
  "Non-Fiction": "#2f7d5b",
  Academic: "#8a4b2a",
  Comics: "#a3315a",
};
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const wrap = (text, n = 16) => {
  const lines = [];
  let cur = "";
  for (const w of text.split(" ")) {
    if ((cur + " " + w).trim().length > n) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
};
const coverSvg = (title, author, category) => {
  const t = wrap(title)
    .map(
      (l, i) =>
        `<text x="150" y="${150 + i * 32}" font-size="26" font-weight="bold" fill="#fff" text-anchor="middle" font-family="Georgia,serif">${esc(l)}</text>`,
    )
    .join("");
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">
<rect width="300" height="450" fill="${COLORS[category]}"/><rect x="14" y="14" width="272" height="422" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
${t}<text x="150" y="400" font-size="16" fill="#fff" text-anchor="middle" font-family="Arial">${esc(author)}</text></svg>`);
};

const fs = require("fs");
const path = require("path");
const COVER_DIR = path.join(__dirname, "seed-covers");
const MIME = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};
const slug = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Use a real image from server/seed-covers/<slug>.(jpg|png|webp) if present
const findCoverFile = (title) => {
  for (const ext of Object.keys(MIME)) {
    const p = path.join(COVER_DIR, slug(title) + ext);
    if (fs.existsSync(p))
      return {
        buffer: fs.readFileSync(p),
        type: MIME[ext],
        name: path.basename(p),
      };
  }
  return null;
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection.db;
  await Book.deleteMany({});
  await db.collection("covers.files").deleteMany({});
  await db.collection("covers.chunks").deleteMany({});
  let real = 0;
  for (const [
    title,
    author,
    description,
    category,
    formats,
    availableCopies,
  ] of books) {
    const file = findCoverFile(title);
    if (file) real++;
    const coverImageId = file
      ? await saveBuffer(file.buffer, file.name, file.type)
      : await saveBuffer(
          coverSvg(title, author, category),
          `${title}.svg`,
          "image/svg+xml",
        );
    await Book.create({
      title,
      author,
      description,
      category,
      formats,
      availableCopies,
      coverImageId,
    });
  }
  console.log(
    `Seeded ${books.length} books with GridFS covers (${real} real images, ${books.length - real} generated)`,
  );
  process.exit(0);
})();
