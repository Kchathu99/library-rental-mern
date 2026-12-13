import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, coverUrl } from '../api';
import { useStore } from '../store.jsx';

const FEE = 2.5;

export default function Cart() {
  const { user, items, updateQty, removeItem, clearCart } = useStore();
  const nav = useNavigate();
  const [err, setErr] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const total = items.reduce((s, i) => s + i.quantity * FEE, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  const checkout = async () => {
    if (!user) return nav('/login?next=/cart');
    setErr(''); setBusy(true);
    try {
      const res = await api('/orders/checkout', { method: 'POST' });
      setResult(res); clearCart();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  if (result) {
    const o = result.order;
    return (
      <div className="card border-0 shadow-sm mx-auto" style={{ maxWidth: 640 }}>
        <div className="card-body text-center p-5">
          <i className="bi bi-check-circle-fill text-success display-3"></i>
          <h2 className="mt-3">Rental confirmed!</h2>
          <p className="text-muted">Order ID: <code>{o._id}</code></p>
          <div className="row g-3 my-3">
            <div className="col-4"><div className="small text-muted">Rented</div><b>{new Date(o.orderDate).toDateString()}</b></div>
            <div className="col-4"><div className="small text-muted">Due date</div><b>{new Date(o.dueDate).toDateString()}</b></div>
            <div className="col-4"><div className="small text-muted">Total fee</div><b>${o.totalFee.toFixed(2)}</b></div>
          </div>
          <div className={`alert ${result.emailSent ? 'alert-success' : 'alert-warning'} py-2`}>
            <i className="bi bi-envelope-check me-2"></i>
            {result.emailSent ? 'A confirmation email has been sent.' : 'Order saved, but the email could not be sent.'}
          </div>
          <Link className="btn btn-primary" to="/orders">View my orders</Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-cart-x display-3 text-muted"></i>
        <h3 className="mt-3">Your cart is empty</h3>
        <Link to="/" className="btn btn-primary mt-2">Browse books</Link>
      </div>
    );
  }

  return (
    <>
      <h2 className="mb-4">Rental Cart</h2>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr><th>Book</th><th>Format</th><th style={{ width: 150 }}>Qty</th><th>Fee</th><th></th></tr>
                </thead>
                <tbody>
                  {items.map((it, idx) => (
                    <tr key={idx}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <img className="cart-thumb" src={coverUrl(it.book.coverImageId)} alt="" />
                          <div>
                            <Link className="fw-semibold text-decoration-none" to={`/books/${it.book._id}`}>{it.book.title}</Link>
                            <div className="small text-muted">{it.book.author}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="badge text-bg-light border">{it.format}</span></td>
                      <td>
                        <div className="input-group input-group-sm">
                          <button className="btn btn-outline-secondary" onClick={() => updateQty(idx, it.quantity - 1)} disabled={it.quantity <= 1}>−</button>
                          <input className="form-control qty-input" value={it.quantity} readOnly />
                          <button className="btn btn-outline-secondary" onClick={() => updateQty(idx, it.quantity + 1)}>+</button>
                        </div>
                      </td>
                      <td>${(it.quantity * FEE).toFixed(2)}</td>
                      <td className="text-end">
                        <button className="btn btn-sm btn-outline-danger" title="Remove" onClick={() => removeItem(idx)}><i className="bi bi-trash"></i></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="mb-3">Order summary</h5>
              <div className="d-flex justify-content-between"><span>Books</span><span>{count}</span></div>
              <div className="d-flex justify-content-between"><span>Fee per book</span><span>${FEE.toFixed(2)}</span></div>
              <div className="d-flex justify-content-between"><span>Rental period</span><span>14 days</span></div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-semibold mb-3"><span>Total</span><span>${total.toFixed(2)}</span></div>
              {err && <div className="alert alert-danger py-2">{err}</div>}
              <div className="d-grid">
                <button className="btn btn-primary btn-lg" disabled={busy} onClick={checkout}>
                  {busy ? <><span className="spinner-border spinner-border-sm me-2"></span>Processing…</>
                    : user ? 'Checkout (mock payment)' : 'Login to checkout'}
                </button>
              </div>
              {!user && <div className="small text-muted mt-2 text-center">Your cart will be kept when you log in.</div>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
