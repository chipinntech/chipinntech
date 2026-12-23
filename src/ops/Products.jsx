import { useState } from 'react';
import { ChevronRight, Copy } from 'lucide-react';
import { agoText, dayText, metricText, productStatus } from './format';
import { Pill, Sheet } from './ui';

export function ProductCard({ product, onOpen }) {
  const status = productStatus(product);
  const latest = product.days[0];
  const isToday = latest && dayText(latest.day) === 'Today';
  return (
    <button type="button" className="op-card op-product" onClick={onOpen}>
      <span className="op-row">
        <strong className="op-title">{product.name}</strong>
        <Pill tone={status.tone}>{status.text}</Pill>
      </span>
      {latest ? (
        <>
          <span className="op-tiles">
            {latest.metrics.slice(0, 4).map((m) => (
              <span className="op-tile" key={m.key}><small>{m.label}</small><b>{metricText(m)}</b></span>
            ))}
          </span>
          <span className="op-note">
            {isToday ? '' : `Figures from ${dayText(latest.day).replace('Y', 'y')}. `}Updated {agoText(latest.receivedAt)}
          </span>
        </>
      ) : (
        <span className="op-note">{product.connected ? 'The key is ready. No report has arrived yet.' : 'Tap to connect it.'}</span>
      )}
    </button>
  );
}

export function ProductSheet({ product, products, onClose }) {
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
  const copy = () =>
    navigator.clipboard.writeText(key).then(() => setMessage('Copied.'), () => setMessage('Press and hold the key to copy it.'));

  return (
    <Sheet title={product.name} onClose={onClose}>
      {product.days.map((day) => (
        <section className="op-day" key={day.day}>
          <h3>{dayText(day.day)}</h3>
          {day.metrics.map((m) => <p className="op-row" key={m.key}><span>{m.label}</span><b>{metricText(m)}</b></p>)}
        </section>
      ))}
      <section className="op-day">
        <h3>Connection</h3>
        {key ? (
          <>
            <p className="op-note">Copy this key now. It is shown only once. Put it in {product.name} and nowhere else.</p>
            <code className="op-key">{key}</code>
            <button type="button" className="op-btn" onClick={copy}><Copy size={16} /> Copy key</button>
          </>
        ) : (
          <>
            <p className="op-note">
              {product.connected
                ? `${product.name} has a key. Make a new one if the old one was lost or shared.`
                : `Make a key, then add it to ${product.name} so it can send its totals here.`}
            </p>
            <button type="button" className="op-btn" onClick={create} disabled={busy}>{product.connected ? 'Make a new key' : 'Make a key'}</button>
          </>
        )}
        {product.connected && <button type="button" className="op-link bad" onClick={cancel} disabled={busy}>Disconnect</button>}
        {message && <p className="op-note" role="status">{message}</p>}
      </section>
    </Sheet>
  );
}

export function MenuRow({ icon: Icon, title, text, onClick, tone = '' }) {
  return (
    <button type="button" className={`op-menu-row ${tone}`} onClick={onClick}>
      <span className="op-chip"><Icon size={18} /></span>
      <span><strong>{title}</strong>{text && <small>{text}</small>}</span>
      <ChevronRight size={18} aria-hidden="true" />
    </button>
  );
}
