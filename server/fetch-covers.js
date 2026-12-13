// Downloads real cover images into server/seed-covers/ using the free Open Library API.
// Run once:  npm run covers     then:  npm run seed
const fs = require("fs");
const path = require("path");

const DIR = path.join(__dirname, "seed-covers");
fs.mkdirSync(DIR, { recursive: true });
const slug = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const books = [
  // Fiction
  { title: "The Great Gatsby", author: "F. Scott Fitzgerald" },
  { title: "1984", author: "George Orwell" },
  { title: "To Kill a Mockingbird", author: "Harper Lee" },
  { title: "Pride and Prejudice", author: "Jane Austen" },
  { title: "The Hobbit", author: "J.R.R. Tolkien" },
  { title: "Dune", author: "Frank Herbert" },
  { title: "Harry Potter and the Sorcerer's Stone", author: "J.K. Rowling" },
  { title: "Harry Potter and the Chamber of Secrets", author: "J.K. Rowling" },
  { title: "Harry Potter and the Prisoner of Azkaban", author: "J.K. Rowling" },
  { title: "Fire & Blood", author: "George R.R. Martin" },
  { title: "A Game of Thrones", author: "George R.R. Martin" },
  { title: "The Fellowship of the Ring", author: "J.R.R. Tolkien" },
  { title: "The Lion, the Witch and the Wardrobe", author: "C.S. Lewis" },
  { title: "The Hunger Games", author: "Suzanne Collins" },
  { title: "The Catcher in the Rye", author: "J.D. Salinger" },
  { title: "The Alchemist", author: "Paulo Coelho" },
  { title: "The Da Vinci Code", author: "Dan Brown" },
  { title: "The Little Prince", author: "Antoine de Saint-Exupéry" },
  { title: "Frankenstein", author: "Mary Shelley" },
  { title: "Dracula", author: "Bram Stoker" },

  // Non-Fiction
  { title: "Steve Jobs", author: "Walter Isaacson" },
  { title: "Atomic Habits", author: "James Clear" },
  { title: "Sapiens", author: "Yuval Noah Harari" },
  { title: "Educated", author: "Tara Westover" },
  { title: "The Diary of a Young Girl", author: "Anne Frank" },
  { title: "Becoming", author: "Michelle Obama" },
  { title: "Rich Dad Poor Dad", author: "Robert T. Kiyosaki" },
  {
    title: "The 7 Habits of Highly Effective People",
    author: "Stephen R. Covey",
  },
  { title: "Thinking, Fast and Slow", author: "Daniel Kahneman" },
  { title: "The Power of Now", author: "Eckhart Tolle" },
  { title: "Man's Search for Meaning", author: "Viktor E. Frankl" },

  // Academic
  { title: "Introduction to Algorithms", author: "Thomas H. Cormen" },
  { title: "Clean Code", author: "Robert C. Martin" },
  { title: "Campbell Biology", author: "Lisa Urry" },
  { title: "Calculus: Early Transcendentals", author: "James Stewart" },
  { title: "Operating System Concepts", author: "Abraham Silberschatz" },

  // Comics
  { title: "Watchmen", author: "Alan Moore" },
  { title: "Maus", author: "Art Spiegelman" },
  { title: "Saga, Vol. 1", author: "Brian K. Vaughan" },
  { title: "Persepolis", author: "Marjane Satrapi" },
  { title: "Batman: The Killing Joke", author: "Alan Moore" },
  { title: "V for Vendetta", author: "Alan Moore" },
  { title: "The Sandman, Vol. 1", author: "Neil Gaiman" },
  { title: "Iron Man: Extremis", author: "Warren Ellis" },
  { title: "Iron Man: Demon in a Bottle", author: "David Michelinie" },
  {
    title: "Invincible Iron Man, Vol. 1: The Five Nightmares",
    author: "Matt Fraction",
  },
  { title: "Batman: Year One", author: "Frank Miller" },
  { title: "Batman: The Dark Knight Returns", author: "Frank Miller" },
  { title: "Batman: The Long Halloween", author: "Jeph Loeb" },
  { title: "Batman: Hush", author: "Jeph Loeb" },
  { title: "Batman: Arkham Asylum", author: "Grant Morrison" },
  { title: "Superman: Red Son", author: "Mark Millar" },
  { title: "Wonder Woman, Vol. 1: Blood", author: "Brian Azzarello" },
  { title: "Spider-Man: Blue", author: "Jeph Loeb" },
  { title: "Spider-Man: Kraven's Last Hunt", author: "J.M. DeMatteis" },
  { title: "Daredevil: Born Again", author: "Frank Miller" },
  { title: "Captain America: The Winter Soldier", author: "Ed Brubaker" },
  { title: "Civil War", author: "Mark Millar" },
  { title: "The Infinity Gauntlet", author: "Jim Starlin" },
  {
    title: "Black Panther: A Nation Under Our Feet",
    author: "Ta-Nehisi Coates",
  },
  { title: "Ms. Marvel, Vol. 1: No Normal", author: "G. Willow Wilson" },
  { title: "Hellboy, Vol. 1: Seed of Destruction", author: "Mike Mignola" },
  {
    title: "The Walking Dead, Vol. 1: Days Gone Bye",
    author: "Robert Kirkman",
  },
];

const exists = (t) =>
  [".jpg", ".jpeg", ".png", ".webp"].some((e) =>
    fs.existsSync(path.join(DIR, slug(t) + e)),
  );

async function coverFor({ title, author }) {
  const q = new URLSearchParams({
    title,
    author,
    limit: "5",
    fields: "title,cover_i",
  });
  const res = await fetch("https://openlibrary.org/search.json?" + q);
  if (!res.ok) throw new Error("search failed " + res.status);
  const doc = (await res.json()).docs.find((d) => d.cover_i);
  if (!doc) return null;
  const img = await fetch(
    `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`,
  );
  if (!img.ok) return null;
  const buf = Buffer.from(await img.arrayBuffer());
  return buf.length > 2000 ? buf : null; // tiny files are placeholders
}

(async () => {
  console.log(`Looking up ${books.length} books...\n`);
  const missing = [];
  for (const b of books) {
    if (exists(b.title)) {
      console.log("skip      ", b.title);
      continue;
    }
    try {
      const buf = await coverFor(b);
      if (buf) {
        fs.writeFileSync(path.join(DIR, slug(b.title) + ".jpg"), buf);
        console.log("saved     ", b.title);
      } else {
        missing.push(b.title);
        console.log("NOT FOUND ", b.title);
      }
    } catch (e) {
      missing.push(b.title);
      console.log("ERROR     ", b.title, "-", e.message);
    }
    await new Promise((r) => setTimeout(r, 400)); // be polite to the API
  }
  if (missing.length) {
    console.log(
      "\nAdd these manually into server/seed-covers/ (name = slug.jpg):",
    );
    missing.forEach((t) => console.log(`  ${slug(t)}.jpg   <- ${t}`));
  }
  console.log("\nDone. Now run: npm run seed");
})();
