require("dns").setServers(["8.8.8.8", "1.1.1.1"]); // fixes querySrv ENOTFOUND for Atlas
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
  [
    "Harry Potter and the Sorcerer's Stone",
    "J.K. Rowling",
    "A boy discovers he is a wizard and starts at Hogwarts.",
    "Fiction",
    ALL,
    7,
  ],
  [
    "Harry Potter and the Chamber of Secrets",
    "J.K. Rowling",
    "Harry's second year brings a hidden chamber and a dark mystery.",
    "Fiction",
    ALL,
    5,
  ],
  [
    "Harry Potter and the Prisoner of Azkaban",
    "J.K. Rowling",
    "A dangerous escapee from Azkaban is said to be hunting Harry.",
    "Fiction",
    ALL,
    4,
  ],
  [
    "Fire & Blood",
    "George R.R. Martin",
    "The history of House Targaryen, the basis for House of the Dragon.",
    "Fiction",
    ["Hardcover", "E-Book"],
    4,
  ],
  [
    "A Game of Thrones",
    "George R.R. Martin",
    "Noble houses fight for the Iron Throne of Westeros.",
    "Fiction",
    ALL,
    6,
  ],
  [
    "The Fellowship of the Ring",
    "J.R.R. Tolkien",
    "A hobbit sets out to destroy a ring of terrible power.",
    "Fiction",
    ["Hardcover", "Paperback"],
    3,
  ],
  [
    "The Lion, the Witch and the Wardrobe",
    "C.S. Lewis",
    "Four children find a magical land through a wardrobe.",
    "Fiction",
    ["Paperback", "E-Book"],
    5,
  ],
  [
    "The Hunger Games",
    "Suzanne Collins",
    "A teenager volunteers to fight in a televised death match.",
    "Fiction",
    ALL,
    6,
  ],
  [
    "The Catcher in the Rye",
    "J.D. Salinger",
    "A restless teenager wanders New York after leaving school.",
    "Fiction",
    ["Paperback"],
    2,
  ],
  [
    "The Alchemist",
    "Paulo Coelho",
    "A shepherd travels in search of treasure and his destiny.",
    "Fiction",
    ["Paperback", "E-Book"],
    6,
  ],
  [
    "The Da Vinci Code",
    "Dan Brown",
    "A symbologist uncovers a secret hidden in famous artworks.",
    "Fiction",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "The Little Prince",
    "Antoine de Saint-Exupéry",
    "A pilot meets a young prince who has traveled between planets.",
    "Fiction",
    ["Hardcover", "Paperback"],
    4,
  ],
  [
    "Frankenstein",
    "Mary Shelley",
    "A scientist creates life and must face the consequences.",
    "Fiction",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "Dracula",
    "Bram Stoker",
    "A Transylvanian count threatens Victorian England.",
    "Fiction",
    ["Paperback", "E-Book"],
    2,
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
  [
    "Rich Dad Poor Dad",
    "Robert T. Kiyosaki",
    "Lessons on money and investing from two contrasting father figures.",
    "Non-Fiction",
    ["Paperback", "E-Book"],
    5,
  ],
  [
    "The 7 Habits of Highly Effective People",
    "Stephen R. Covey",
    "A principle-based approach to personal and professional effectiveness.",
    "Non-Fiction",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "Thinking, Fast and Slow",
    "Daniel Kahneman",
    "How two systems of thought shape our judgments and decisions.",
    "Non-Fiction",
    ["Hardcover", "Paperback"],
    3,
  ],
  [
    "The Power of Now",
    "Eckhart Tolle",
    "A guide to spiritual enlightenment through living in the present.",
    "Non-Fiction",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "Man's Search for Meaning",
    "Viktor E. Frankl",
    "A psychiatrist's reflections on finding purpose in a concentration camp.",
    "Non-Fiction",
    ["Paperback"],
    3,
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
  [
    "Batman: The Killing Joke",
    "Alan Moore",
    "The Joker's origin and his attempt to break Commissioner Gordon.",
    "Comics",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "V for Vendetta",
    "Alan Moore",
    "A masked anarchist fights a totalitarian government in Britain.",
    "Comics",
    ["Paperback", "E-Book"],
    2,
  ],
  [
    "The Sandman, Vol. 1",
    "Neil Gaiman",
    "The Lord of Dreams escapes captivity and rebuilds his realm.",
    "Comics",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "Iron Man: Extremis",
    "Warren Ellis",
    "Tony Stark faces a bio-engineered super-soldier and upgrades his armor into his own body.",
    "Comics",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "Iron Man: Demon in a Bottle",
    "David Michelinie",
    "Tony Stark battles alcoholism while villains threaten his company.",
    "Comics",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "Invincible Iron Man, Vol. 1: The Five Nightmares",
    "Matt Fraction",
    "Stark Industries is attacked by a villain who has stolen his technology.",
    "Comics",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "Batman: Year One",
    "Frank Miller",
    "Bruce Wayne's first year as Batman and Jim Gordon's first year in Gotham.",
    "Comics",
    ["Paperback", "E-Book"],
    5,
  ],
  [
    "Batman: The Dark Knight Returns",
    "Frank Miller",
    "An aging Bruce Wayne returns as Batman to face a darker Gotham.",
    "Comics",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "Batman: The Long Halloween",
    "Jeph Loeb",
    "A serial killer strikes on holidays while Batman, Gordon and Harvey Dent investigate.",
    "Comics",
    ["Paperback", "E-Book"],
    5,
  ],
  [
    "Batman: Hush",
    "Jeph Loeb",
    "A mysterious villain manipulates Batman's greatest enemies against him.",
    "Comics",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "Batman: Arkham Asylum",
    "Grant Morrison",
    "Batman enters the asylum as the inmates take over.",
    "Comics",
    ["Hardcover", "Paperback"],
    2,
  ],
  [
    "Superman: Red Son",
    "Mark Millar",
    "What if Superman's rocket had landed in Soviet Russia?",
    "Comics",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "Wonder Woman, Vol. 1: Blood",
    "Brian Azzarello",
    "Diana discovers the truth about her origins and the gods of Olympus.",
    "Comics",
    ["Paperback", "E-Book"],
    2,
  ],
  [
    "Spider-Man: Blue",
    "Jeph Loeb",
    "Peter Parker looks back on his early romance with Gwen Stacy.",
    "Comics",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "Spider-Man: Kraven's Last Hunt",
    "J.M. DeMatteis",
    "Kraven the Hunter buries Spider-Man alive and takes his place.",
    "Comics",
    ["Paperback"],
    2,
  ],
  [
    "Daredevil: Born Again",
    "Frank Miller",
    "Kingpin discovers Daredevil's identity and destroys Matt Murdock's life.",
    "Comics",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "Captain America: The Winter Soldier",
    "Ed Brubaker",
    "Steve Rogers confronts a ghost from his past in a modern espionage thriller.",
    "Comics",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "Civil War",
    "Mark Millar",
    "Marvel's heroes split over a law requiring them to register their identities.",
    "Comics",
    ["Paperback", "E-Book"],
    5,
  ],
  [
    "The Infinity Gauntlet",
    "Jim Starlin",
    "Thanos gains the Infinity Gems and the heroes must stop him.",
    "Comics",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "Black Panther: A Nation Under Our Feet",
    "Ta-Nehisi Coates",
    "T'Challa faces rebellion and unrest in Wakanda.",
    "Comics",
    ["Paperback", "E-Book"],
    3,
  ],
  [
    "Ms. Marvel, Vol. 1: No Normal",
    "G. Willow Wilson",
    "A teenage girl in Jersey City gains shape-shifting powers.",
    "Comics",
    ["Paperback", "E-Book"],
    4,
  ],
  [
    "Hellboy, Vol. 1: Seed of Destruction",
    "Mike Mignola",
    "A demon raised by humans investigates the paranormal.",
    "Comics",
    ["Paperback"],
    2,
  ],
  [
    "The Walking Dead, Vol. 1: Days Gone Bye",
    "Robert Kirkman",
    "A sheriff wakes from a coma into a zombie apocalypse.",
    "Comics",
    ["Paperback", "E-Book"],
    5,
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
