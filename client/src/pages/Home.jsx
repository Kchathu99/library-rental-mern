import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, coverUrl } from '../api';

const CATS = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'];
const FORMATS = ['Hardcover', 'Paperback', 'E-Book'];
export const catColor = { Fiction: 'primary', 'Non-Fiction': 'success', Academic: 'warning', Comics: 'danger' };
const EMPTY = { q: '', category: '', format: '', available: '', page: 1 };

export default function Home() {
  const [f, setF] = useState(EMPTY);
  const [data, setData] = useState({ books: [], totalPages: 1, total: 0 });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const p = new URLSearchParams({ limit: 8 });
    Object.entries(f).forEach(([k, v]) => v && p.set(k, v));
    setLoading(true);
    const t = setTimeout(() => {
      api('/books?' + p).then((d) => { setData(d); setErr(''); }).catch((e) => setErr(e.message)).finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [f]);

  const set = (k, v) => setF({ ...f, [k]: v, page: 1 });
  const go = (p) => { setF({ ...f, page: p }); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const pages = Array.from({ length: data.totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === data.totalPages || Math.abs(p - f.page) <= 1);
  let last = 0;

  return (
    <>
      <div className="hero p-4 p-md-5 mb-4">
        <h1 className="display-6 mb-1">Find your next great read</h1>
        <p className="mb-0 opacity-75">Browse the catalog, pick a format, and rent for 14 days.</p>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="row g-2">
            <div className="col-12 col-lg-5">
              <div className="input-group">
                <span className="input-group-text bg-white"><i className="bi bi-search"></i></span>
                <input className="form-control" placeholder="Search title, author or description" value={f.q} onChange={(e) => set('q', e.target.value)} />
              </div>
            </div>
            <div className="col-6 col-lg-2">
              <select className="form-select" value={f.category} onChange={(e) => set('category', e.target.value)}>
                <option value="">All categories</option>
                {CATS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-6 col-lg-2">
              <select className="form-select" value={f.format} onChange={(e) => set('format', e.target.value)}>
                <option value="">All formats</option>
                {FORMATS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-6 col-lg-2">
              <select className="form-select" value={f.available} onChange={(e) => set('available', e.target.value)}>
                <option value="">All books</option>
                <option value="true">Available only</option>
              </select>
            </div>
            <div className="col-6 col-lg-1 d-grid">
              <button className="btn btn-outline-secondary" title="Reset filters" onClick={() => setF(EMPTY)}><i className="bi bi-x-circle"></i></button>
            </div>
          </div>
        </div>
      </div>

      {err && <div className="alert alert-danger">{err}</div>}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-muted">{loading ? 'Loading…' : `${data.total} book${data.total === 1 ? '' : 's'} found`}</span>
        {loading && <div className="spinner-border spinner-border-sm text-primary"></div>}
      </div>

      {!loading && !data.books.length && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-journal-x display-4"></i>
          <p className="mt-2">No books match your filters.</p>
        </div>
      )}

      <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 g-md-4">
        {data.books.map((b) => (
          <div className="col" key={b._id}>
            <div className="card book-card h-100 shadow-sm">
              <Link to={`/books/${b._id}`}><img src={coverUrl(b.coverImageId)} className="card-img-top" alt={b.title} /></Link>
              <div className="card-body d-flex flex-column">
                <span className={`badge text-bg-${catColor[b.category]} align-self-start mb-2`}>{b.category}</span>
                <h5 className="book-title mb-1"><Link to={`/books/${b._id}`}>{b.title}</Link></h5>
                <div className="text-muted small mb-2">{b.author}</div>
                <div className="mt-auto small">
                  <div className="text-muted mb-1">{b.formats.join(' · ')}</div>
                  {b.availableCopies > 0
                    ? <span className="text-success"><i className="bi bi-check-circle-fill me-1"></i>{b.availableCopies} available</span>
                    : <span className="text-danger"><i className="bi bi-x-circle-fill me-1"></i>Unavailable</span>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {data.totalPages > 1 && (
        <nav className="mt-4 d-flex justify-content-center">
          <ul className="pagination mb-0">
            <li className={`page-item ${f.page <= 1 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => go(f.page - 1)}>&laquo; Prev</button>
            </li>
            {pages.map((p) => {
              const gap = p - last > 1; last = p;
              return (
                <Fragment key={p}>
                  {gap && <li className="page-item disabled"><span className="page-link">…</span></li>}
                  <li className={`page-item ${p === f.page ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => go(p)}>{p}</button>
                  </li>
                </Fragment>
              );
            })}
            <li className={`page-item ${f.page >= data.totalPages ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => go(f.page + 1)}>Next &raquo;</button>
            </li>
          </ul>
        </nav>
      )}
    </>
  );
}
