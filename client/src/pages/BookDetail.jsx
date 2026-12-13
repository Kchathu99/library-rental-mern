import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, coverUrl } from '../api';
import { useStore } from '../store.jsx';
import { catColor } from './Home.jsx';

export default function BookDetail() {
  const { id } = useParams();
  const { addToCart } = useStore();
  const [book, setBook] = useState(null);
  const [format, setFormat] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/books/' + id).then((b) => { setBook(b); setFormat(b.formats[0]); }).catch((e) => setErr(e.message));
  }, [id]);

  if (err) return <div className="alert alert-danger">{err}</div>;
  if (!book) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

  const available = book.availableCopies > 0;

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Catalog</Link></li>
          <li className="breadcrumb-item active">{book.title}</li>
        </ol>
      </nav>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <div className="row g-4">
            <div className="col-md-4 text-center">
              <img src={coverUrl(book.coverImageId)} alt={book.title} className="cover-lg" />
            </div>
            <div className="col-md-8">
              <span className={`badge text-bg-${catColor[book.category]} mb-2`}>{book.category}</span>
              <h2 className="mb-1">{book.title}</h2>
              <p className="text-muted fs-5">by {book.author}</p>
              <p>{book.description}</p>

              <ul className="list-unstyled mb-3">
                <li><i className="bi bi-journal-bookmark me-2 text-primary"></i><b>Formats:</b> {book.formats.join(', ')}</li>
                <li><i className="bi bi-cash-coin me-2 text-primary"></i><b>Rental fee:</b> $2.50 per copy (14 days)</li>
                <li className={available ? 'text-success' : 'text-danger'}>
                  <i className={`bi ${available ? 'bi-check-circle-fill' : 'bi-x-circle-fill'} me-2`}></i>
                  {available ? `${book.availableCopies} copies available` : 'Currently unavailable'}
                </li>
              </ul>

              <div className="row g-2 align-items-end">
                <div className="col-6 col-md-4">
                  <label className="form-label small mb-1">Format</label>
                  <select className="form-select" value={format} onChange={(e) => setFormat(e.target.value)}>
                    {book.formats.map((f) => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div className="col-6 col-md-3">
                  <label className="form-label small mb-1">Quantity</label>
                  <input type="number" className="form-control" min="1" max={book.availableCopies} value={qty}
                    onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))} />
                </div>
                <div className="col-12 col-md-5 d-grid">
                  <button className="btn btn-primary" disabled={!available}
                    onClick={() => { addToCart(book, format, qty); setAdded(true); setTimeout(() => setAdded(false), 2500); }}>
                    <i className="bi bi-cart-plus me-2"></i>Add to rental cart
                  </button>
                </div>
              </div>

              {added && (
                <div className="alert alert-success mt-3 py-2 d-flex justify-content-between align-items-center">
                  <span><i className="bi bi-check2-circle me-2"></i>Added to your cart</span>
                  <Link to="/cart" className="alert-link">View cart</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
