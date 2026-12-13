import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const Ctx = createContext();
export const useStore = () => useContext(Ctx);

const toPayload = (items) => items.map((i) => ({ book: i.book._id, format: i.format, quantity: i.quantity }));

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  // cart item shape: { book: {_id,title,author,formats,availableCopies}, format, quantity }
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));

  const saveCart = (next) => {
    setItems(next);
    localStorage.setItem('cart', JSON.stringify(next));
    if (localStorage.getItem('token')) api('/cart', { method: 'PUT', body: { items: toPayload(next) } }).catch(() => {});
  };

  // On refresh while logged in, server cart is the source of truth
  useEffect(() => {
    if (!user) return;
    api('/cart').then((d) => { setItems(d.items); localStorage.setItem('cart', JSON.stringify(d.items)); }).catch(() => {});
    // eslint-disable-next-line
  }, []);

  const authSuccess = async ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    // merge guest cart into the saved cart
    const merged = await api('/cart/merge', { method: 'POST', body: { items: toPayload(items) } });
    setItems(merged.items);
    localStorage.setItem('cart', JSON.stringify(merged.items));
  };

  const logout = () => {
    localStorage.removeItem('token'); localStorage.removeItem('user'); localStorage.removeItem('cart');
    setUser(null); setItems([]);
  };

  const addToCart = (book, format, quantity = 1) => {
    const next = [...items];
    const found = next.find((i) => i.book._id === book._id && i.format === format);
    if (found) next[next.indexOf(found)] = { ...found, quantity: found.quantity + quantity };
    else next.push({ book, format, quantity });
    saveCart(next);
  };
  const updateQty = (idx, q) => saveCart(items.map((it, i) => (i === idx ? { ...it, quantity: Math.max(1, q) } : it)));
  const removeItem = (idx) => saveCart(items.filter((_, i) => i !== idx));
  const clearCart = () => { setItems([]); localStorage.setItem('cart', '[]'); };

  return (
    <Ctx.Provider value={{ user, items, authSuccess, logout, addToCart, updateQty, removeItem, clearCart }}>
      {children}
    </Ctx.Provider>
  );
}
