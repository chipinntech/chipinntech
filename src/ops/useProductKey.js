import { useState } from 'react';

// Making, replacing and cancelling a product's key. Used by the phone and desktop views.
export function useProductKey(product, products) {
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const run = async (work) => {
    setBusy(true);
    setMessage('');
    try {
      await work();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };
  const create = () => {
    if (product.connected && !window.confirm(`Make a new key for ${product.name}? The old key stops working at once.`)) return;
    run(async () => setKey(await products.createKey(product.id)));
  };
  const cancel = () => {
    if (!window.confirm(`Disconnect ${product.name}? It can no longer send figures.`)) return;
    run(async () => {
      await products.cancelKey(product.id);
      setKey('');
      setMessage('Disconnected.');
    });
  };
  const copy = (text, done, failed) =>
    navigator.clipboard.writeText(text).then(() => setMessage(done), () => setMessage(failed));

  return { key, busy, message, create, cancel, copy };
}
