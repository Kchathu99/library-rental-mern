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
- Seeded catalog of 21 books (Fiction, Non-Fiction, Academic, Comics)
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
    ├── models/             User, Book, Cart, Order
    ├── routes/             auth, books, cart, orders
    ├── middleware/         JWT auth
    ├── utils/              gridfs.js, mailer.js
    ├── seed.js             Demo books (array of objects) + GridFS covers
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
```

For a local database use `MONGO_URI=mongodb://127.0.0.1:27017/library_rental`.

(Optional) Download real book covers into `server/seed-covers/`:

```bash
npm run covers
```

Books without an image file get a generated cover.

Seed the database and start the API:

```bash
npm run seed     # inserts 21 books + covers into GridFS
npm run dev      # http://localhost:5000
```

### 2. Frontend (new terminal)

```bash
cd client
npm install
npm run dev      # http://localhost:5173
```

## Email

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` and `SMTP_PASS` in `.env` to send real emails (for Gmail, use an App Password). If they are empty, a free Ethereal test inbox is used and the preview link is printed in the server console.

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

## Adding a book with a cover (Multer + GridFS)

Send `POST /api/books` (for example from Postman) with the header `Authorization: Bearer <token>` and form-data fields: `title`, `author`, `description`, `category`, `formats` (comma separated), `availableCopies`, and a file field named `cover`.

## Notes

- The guest cart lives in localStorage and is merged into the user's saved cart on login.
- Re-running `npm run seed` replaces all books and covers. Users and orders are kept.
- Never commit your `.env` file.
