import { useCallback, useEffect, useState } from 'react';

export const SAVED = 'chipinn_products_saved';
const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(SAVED));
  } catch {
    return null;
  }
};

// Loads each product's totals, and keeps the last ones for when there is no connection.
export function useProducts(user) {
  const [list, setList] = useState(readSaved);
  const [error, setError] = useState('');

  const call = useCallback(async (path, method = 'GET') => {
    const response = await fetch(`/api/ops/products${path}`, {
      method,
      headers: { Authorization: `Bearer ${await user.getIdToken()}` },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'The figures could not be loaded.');
    return body;
  }, [user]);

  const load = useCallback(async () => {
    if (!user) return false;
    try {
      const { products } = await call('');
      if (!Array.isArray(products)) throw new Error('The figures could not be loaded.');
      setList(products);
      setError('');
      localStorage.setItem(SAVED, JSON.stringify(products));
      return true;
    } catch (err) {
      setError(navigator.onLine ? err.message : 'You are offline.');
      return false;
    }
  }, [user, call]);

  // Refresh on opening, on coming back to the app, and every five minutes.
  useEffect(() => {
    const refresh = () => document.visibilityState === 'visible' && load();
    refresh();
    const timer = setInterval(refresh, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('online', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('online', refresh);
    };
  }, [load]);

  const createKey = async (id) => {
    const { key } = await call(`/${id}/key`, 'POST');
    load();
    return key;
  };
  const cancelKey = async (id) => {
    await call(`/${id}/key`, 'DELETE');
    await load();
  };
  return { list, error, reload: load, createKey, cancelKey };
}
