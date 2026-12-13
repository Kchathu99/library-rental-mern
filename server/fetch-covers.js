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

// Read [title, author] pairs straight from seed.js so the lists never drift apart
const src = fs.readFileSync(path.join(__dirname, "seed.js"), "utf8");
const books = [...src.matchAll(/^\s*\['([^']+)',\s*'([^']+)',/gm)].map((m) => ({
  title: m[1],
  author: m[2],
}));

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
  const missing = [];
  for (const b of books) {
    if (exists(b.title)) {
      console.log("skip  ", b.title);
      continue;
    }
    try {
      const buf = await coverFor(b);
      if (buf) {
        fs.writeFileSync(path.join(DIR, slug(b.title) + ".jpg"), buf);
        console.log("saved ", b.title);
      } else {
        missing.push(b.title);
        console.log("NOT FOUND", b.title);
      }
    } catch (e) {
      missing.push(b.title);
      console.log("ERROR ", b.title, "-", e.message);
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
