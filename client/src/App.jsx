import { Routes, Route, Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from './store.jsx';
import Home from './pages/Home.jsx';
import BookDetail from './pages/BookDetail.jsx';
import Cart from './pages/Cart.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Orders from './pages/Orders.jsx';

export default function App() {
  const { user, items, logout } = useStore();
  const nav = useNavigate();
  const count = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-md navbar-dark app-navbar shadow-sm sticky-top">
        <div className="container">
          <Link className="navbar-brand brand-font fs-4" to="/"><i className="bi bi-book-half me-2"></i>Library Rentals</Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="mainNav">
            <ul className="navbar-nav ms-auto align-items-md-center gap-md-2">
              <li className="nav-item"><NavLink className="nav-link" to="/" end>Catalog</NavLink></li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/cart">
                  <i className="bi bi-cart3 me-1"></i>Cart
                  {count > 0 && <span className="badge rounded-pill bg-warning text-dark ms-1">{count}</span>}
                </NavLink>
              </li>
              {user ? (
                <>
                  <li className="nav-item"><NavLink className="nav-link" to="/orders"><i className="bi bi-receipt me-1"></i>My Orders</NavLink></li>
                  <li className="nav-item text-white-50 small px-2 d-none d-md-block"><i className="bi bi-person-circle me-1"></i>{user.name}</li>
                  <li className="nav-item">
                    <button className="btn btn-outline-light btn-sm" onClick={() => { logout(); nav('/'); }}>Logout</button>
                  </li>
                </>
              ) : (
                <>
                  <li className="nav-item"><NavLink className="nav-link" to="/login">Login</NavLink></li>
                  <li className="nav-item"><Link className="btn btn-warning btn-sm" to="/register">Register</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <main className="container py-4 flex-grow-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/orders" element={<Orders />} />
        </Routes>
      </main>

      <footer className="text-center small py-3 border-top bg-white">
        © {new Date().getFullYear()} Library Rentals · 14-day rentals · $2.50 per book
      </footer>
    </div>
  );
}
