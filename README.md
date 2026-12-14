# Library & Book Rental Management System (MERN)

A full-stack web app where users can browse a book catalog, register and log in, manage a rental cart, and complete a mock checkout. A confirmation email is sent after each rental.

## Tech Stack

- **Frontend:** React (Vite), React Router, Bootstrap 5
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose), GridFS for cover images
- **Auth:** JWT + bcrypt
- **Uploads:** Multer (memory storage) → GridFS
- **Email:** Nodemailer

## Features

- Register and login, with passwords hashed using bcrypt and JWT-protected routes
- Seeded catalog of 68 books (Fiction, Non-Fiction, Academic, Comics)
- Cover images stored in MongoDB with GridFS (no external image URLs)
- Search by title, author or description
- Combined filters: category, format and availability
- Pagination (`?page=1&limit=10`)
- Rental cart with format selection, quantity update and remove
- Cart works for guests (localStorage) and is saved per user after login
- Mock checkout: $2.50 per book, 14-day rental, stock check
- Orders saved with user, items, order date, due date and total fee
- Confirmation email with summary, order ID, rental date and due date

## Project Structure

```
library-rental/
├── client/                 React frontend
│   └── src/
│       ├── pages/          Home, BookDetail, Cart, AuthPage, Orders
│       ├── store.jsx       Auth + cart state
│       └── api.js          API helper
└── server/                 Express backend
    ├── data/books.json     Demo books (array of objects, 68 books)
    ├── models/             User, Book, Cart, Order
    ├── routes/             auth, books, cart, orders
    ├── middleware/         JWT auth
    ├── utils/              gridfs.js, mailer.js
    ├── seed.js             Loads books.json + covers into MongoDB (GridFS)
    └── fetch-covers.js     Optional: downloads real cover images
```

## Prerequisites

- Node.js 18 or higher
- MongoDB: a free MongoDB Atlas cluster, or a local MongoDB installation

## Setup

### 1. Backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and fill in the values:

```
PORT=5000
MONGO_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/library_rental?appName=Cluster0
JWT_SECRET=any_long_random_text

# Email (Nodemailer) - optional, see the Email section below
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_letter_app_password
MAIL_FROM="Library Rentals <your_email@gmail.com>"
```

For a local database use `MONGO_URI=mongodb://127.0.0.1:27017/library_rental`.

(Optional) Download real book covers into `server/seed-covers/`:

```bash
npm run covers
```

Books without an image file get a generated cover.

Seed the database and start the API:

```bash
npm run seed     # inserts 68 books + covers into GridFS
npm run dev      # http://localhost:5000
```

### 2. Frontend (new terminal)

```bash
cd client
npm install
npm run dev      # http://localhost:5173
```

Open http://localhost:5173 in your browser.

## Demo Books and Covers

- All demo books are defined in `server/data/books.json` as an array of objects:

  ```json
  {
    "title": "Atomic Habits",
    "author": "James Clear",
    "description": "A self-help guide to building good habits with small changes.",
    "category": "Non-Fiction",
    "formats": ["Hardcover", "Paperback", "E-Book"],
    "availableCopies": 8
  }
  ```

- `category` must be one of `Fiction`, `Non-Fiction`, `Academic` or `Comics`.
- `formats` can include `Hardcover`, `Paperback` and `E-Book`.
- To add a book, add an object to `books.json` and run `npm run seed` again.
- To use a real cover, put an image in `server/seed-covers/` named after the title in lowercase with dashes (for example `atomic-habits.jpg`, `saga-vol-1.png`) and run `npm run seed`. The image is uploaded into MongoDB (GridFS).
- Books with no image file get a generated cover, which is also stored in GridFS.

## Email

After a successful checkout, a rental confirmation email is sent with Nodemailer. It includes the rental summary (titles, formats, quantities, total fee), the order ID, the rental date and the due date. It is sent to the email of the logged-in user.

**Option A: Gmail (real emails)**

1. Turn on 2-Step Verification in your Google account.
2. Create an App Password at https://myaccount.google.com/apppasswords.
3. Put these values in `server/.env`, using the app password without spaces:

   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_16_letter_app_password
   MAIL_FROM="Library Rentals <your_email@gmail.com>"
   ```

4. Restart the server.

**Option B: No setup (testing)**

Leave the `SMTP_*` values empty. A free Ethereal test inbox is used, and a preview link of the email is printed in the server console. The email is not delivered to a real inbox.

## API

| Method   | Route                                                          | Auth | Notes                                                     |
| -------- | -------------------------------------------------------------- | ---- | --------------------------------------------------------- |
| POST     | /api/auth/register, /api/auth/login                            | –    | returns JWT                                               |
| GET      | /api/auth/me                                                   | ✔    | current user                                              |
| GET      | /api/books?q=&category=&format=&available=true&page=1&limit=10 | –    | filters combine                                           |
| GET      | /api/books/:id                                                 | –    | book detail                                               |
| GET      | /api/books/cover/:fileId                                       | –    | streams image from GridFS                                 |
| POST     | /api/books                                                     | ✔    | multipart/form-data, file field `cover` (Multer → GridFS) |
| GET, PUT | /api/cart                                                      | ✔    | saved per user                                            |
| POST     | /api/cart/merge                                                | ✔    | merges guest cart after login                             |
| POST     | /api/orders/checkout                                           | ✔    | mock payment, stock check, email                          |
| GET      | /api/orders, /api/orders/:id                                   | ✔    | order history                                             |

## Adding a Book with a Cover (Multer + GridFS)

Send `POST /api/books` (for example from Postman) with the header `Authorization: Bearer <token>` and form-data fields:

- `title`, `author`, `description`
- `category` (`Fiction`, `Non-Fiction`, `Academic` or `Comics`)
- `formats` (comma separated, for example `Paperback,E-Book`)
- `availableCopies`
- `cover` (a file field with the image)

Multer reads the uploaded file into memory and it is saved into MongoDB using GridFS (collections `covers.files` and `covers.chunks`). The book stores only the `coverImageId`, and the image is served from `GET /api/books/cover/:fileId`.

## Troubleshooting

| Problem                            | Fix                                                                                                                                                |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bad auth : Authentication failed` | The username or password in `MONGO_URI` is wrong. Reset the database user's password in Atlas and update `.env`.                                   |
| `querySrv ENOTFOUND`               | DNS problem reaching Atlas. The scripts already set Google/Cloudflare DNS in Node; also check your VPN or network.                                 |
| `ECONNREFUSED 127.0.0.1:27017`     | Local MongoDB is not running. Start the MongoDB service.                                                                                           |
| Books show but images are broken   | Run `npm run seed` again and refresh the page.                                                                                                     |
| Email not received                 | Restart the server after editing `.env`, register with an email you can open, check Spam, and read the `Email failed:` line in the server console. |
| `EADDRINUSE :5000`                 | Port 5000 is in use. Change `PORT` in `.env` and the proxy in `client/vite.config.js`.                                                             |

## Notes

- The guest cart lives in localStorage and is merged into the user's saved cart on login.
- Re-running `npm run seed` replaces all books and covers. Users and orders are kept, but old orders will refer to replaced books.
- Never commit your `.env` file. It is listed in `.gitignore`.
