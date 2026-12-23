import { useState } from 'react';
import { Copy } from 'lucide-react';
import { agoText, dayText, metricText, productStatus } from './format';
import { hasSetup, setupCode } from './setupCode';
import { useProductKey } from './useProductKey';
import './products-desktop.css';

const COPY_FAILED = 'Your browser blocked copying. Select the key above and copy it yourself.';

function Connection({ product, products }) {
  const { key, busy, message, create, cancel, copy } = useProductKey(product, products);
  if (!hasSetup(product.id)) return <p className="opd-note">{product.name} can&rsquo;t send figures yet. It will connect here once it has a database.</p>;
  return (
    <div className="opd-connect">
      {key ? (
        <>
          <p><strong>Finish connecting {product.name}</strong></p>
          <ol>
            <li>Press &ldquo;Copy setup code&rdquo;. Your key is already inside it.</li>
            <li>Open the {product.name} project in Supabase, then SQL Editor.</li>
            <li>Paste the code and press Run. Don&rsquo;t save it there.</li>
            <li>Come back and press Refresh.</li>
          </ol>
          <code>{key}</code>
          <p className="opd-note">This key is shown only once. Don&rsquo;t send it to anyone.</p>
          <div className="opd-actions">
            <button type="button" className="opd-btn dark" onClick={() => copy(setupCode(product.id, key), 'Setup code copied.', COPY_FAILED)}><Copy size={14} /> Copy setup code</button>
            <button type="button" className="opd-btn" onClick={() => copy(key, 'Key copied.', COPY_FAILED)}>Copy key only</button>
          </div>
        </>
      ) : (
        <>
          <p className="opd-note">
            {product.connected ? 'Make a new key if the old one was lost or shared.' : 'Make a key so it can send its totals here every hour.'}
          </p>
          <div className="opd-actions">
            <button type="button" className={`opd-btn ${product.connected ? '' : 'dark'}`} onClick={create} disabled={busy}>
              {product.connected ? 'Make a new key' : 'Make a key'}
            </button>
            {product.connected && <button type="button" className="opd-btn red" onClick={cancel} disabled={busy}>Disconnect</button>}
          </div>
        </>
      )}
      {message && <p className="opd-note" role="status">{message}</p>}
    </div>
  );
}

function Card({ product, products }) {
  const [showDays, setShowDays] = useState(false);
  const status = productStatus(product);
  const [latest, ...earlier] = product.days;
  return (
    <section className="opd-card">
      <header>
        <h2>{product.name}</h2>
        <span className={`opd-pill ${status.tone}`}>{status.text}</span>
      </header>
      {latest && (
        <>
          <dl className="opd-figures">
            {latest.metrics.map((m) => <div key={m.key}><dt>{m.label}</dt><dd>{metricText(m)}</dd></div>)}
          </dl>
          <p className="opd-note">{dayText(latest.day)}, updated {agoText(latest.receivedAt)}</p>
          {earlier.length > 0 && (
            <button type="button" className="opd-link" aria-expanded={showDays} onClick={() => setShowDays(!showDays)}>
              {showDays ? 'Hide earlier days' : 'Show earlier days'}
            </button>
          )}
          {showDays && (
            <div className="opd-scroll">
              <table>
                <thead><tr><th>Day</th>{latest.metrics.map((m) => <th key={m.key}>{m.label}</th>)}</tr></thead>
                <tbody>
                  {earlier.map((day) => (
                    <tr key={day.day}>
                      <td>{dayText(day.day)}</td>
                      {latest.metrics.map(({ key }) => {
                        const metric = day.metrics.find((m) => m.key === key);
                        return <td key={key}>{metric ? metricText(metric) : '-'}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {!latest && product.connected && <p className="opd-note">The key is ready. No report has arrived yet.</p>}
      <Connection product={product} products={products} />
    </section>
  );
}

export default function ProductsDesktop({ products }) {
  const { list, error } = products;
  return (
    <div className="opd">
      {error && <p className="opd-notice" role="status">{error}{list ? ' Showing the last figures.' : ''}</p>}
      {!list && !error && <p className="opd-notice" role="status">Loading your products</p>}
      <div className="opd-grid">{list?.map((p) => <Card key={p.id} product={p} products={products} />)}</div>
    </div>
  );
}
