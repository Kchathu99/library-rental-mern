import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useStore } from '../store.jsx';

export default function Orders() {
  const { user } = useStore();
  const [orders, setOrders] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => { if (user) api('/orders').then(setOrders).catch((e) => setErr(e.message)); }, [user]);

  if (!user) return <div className="alert alert-info">Please <Link to="/login?next=/orders">login</Link> to see your orders.</div>;
  if (err) return <div className="alert alert-danger">{err}</div>;
  if (!orders) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

  return (
    <>
      <h2 className="mb-4">My Rental Orders</h2>
      {!orders.length && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-receipt display-4"></i>
          <p className="mt-2">No orders yet.</p>
          <Link to="/" className="btn btn-primary">Browse books</Link>
        </div>
      )}
      {orders.map((o) => {
        const overdue = new Date(o.dueDate) < new Date();
        return (
          <div className="card border-0 shadow-sm mb-3" key={o._id}>
            <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
              <span className="small text-muted">Order <code>{o._id}</code></span>
              <span className={`badge ${overdue ? 'text-bg-danger' : 'text-bg-success'}`}>{overdue ? 'Overdue' : 'Active'}</span>
            </div>
            <div className="card-body">
              <div className="row g-3 mb-3">
                <div className="col-6 col-md-4"><div className="small text-muted">Rented on</div><b>{new Date(o.orderDate).toDateString()}</b></div>
                <div className="col-6 col-md-4"><div className="small text-muted">Due date</div><b>{new Date(o.dueDate).toDateString()}</b></div>
                <div className="col-12 col-md-4"><div className="small text-muted">Total fee</div><b>${o.totalFee.toFixed(2)}</b></div>
              </div>
              <ul className="list-group list-group-flush">
                {o.items.map((i, k) => (
                  <li className="list-group-item d-flex justify-content-between px-0" key={k}>
                    <span>{i.title} <span className="badge text-bg-light border ms-1">{i.format}</span></span>
                    <span className="text-muted">× {i.quantity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </>
  );
}
