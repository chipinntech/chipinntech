import { DurableObject } from 'cloudflare:workers';

const DAY = 24 * 60 * 60 * 1000;
const hash = async (text) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

// Holds product keys (hashed) and one report per product per day.
export class OpsStore extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS keys (product TEXT PRIMARY KEY, hash TEXT NOT NULL, created_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS reports (
        product TEXT NOT NULL, day TEXT NOT NULL, metrics TEXT NOT NULL, received_at INTEGER NOT NULL,
        PRIMARY KEY (product, day));
    `);
  }

  // Makes a new key and cancels the old one. The key itself is never stored.
  async createKey(product) {
    const random = [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const key = `chipinn_${product}_${random}`;
    this.sql.exec('INSERT OR REPLACE INTO keys VALUES (?, ?, ?)', product, await hash(key), Date.now());
    return key;
  }

  cancelKey(product) {
    this.sql.exec('DELETE FROM keys WHERE product = ?', product);
  }

  async productForKey(key) {
    return this.sql.exec('SELECT product FROM keys WHERE hash = ?', await hash(key)).toArray()[0]?.product ?? null;
  }

  save(product, metrics) {
    const now = Date.now();
    // Ghana is on UTC all year, so the UTC date is the local date.
    const day = new Date(now).toISOString().slice(0, 10);
    this.sql.exec('INSERT OR REPLACE INTO reports VALUES (?, ?, ?, ?)', product, day, JSON.stringify(metrics), now);
    this.sql.exec('DELETE FROM reports WHERE day < ?', new Date(now - 400 * DAY).toISOString().slice(0, 10));
  }

  list(products) {
    return products.map(({ id, name }) => {
      const days = this.sql
        .exec('SELECT day, metrics, received_at FROM reports WHERE product = ? ORDER BY day DESC LIMIT 7', id)
        .toArray()
        .map((row) => ({ day: row.day, metrics: JSON.parse(row.metrics), receivedAt: row.received_at }));
      const connected = this.sql.exec('SELECT 1 FROM keys WHERE product = ?', id).toArray().length > 0;
      return { id, name, connected, days };
    });
  }
}
