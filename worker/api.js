import { MAX_REPORT_BYTES, PRODUCTS, readReport } from './report.js';

const json = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

const bearer = (request) => (request.headers.get('Authorization') || '').match(/^Bearer (\S+)$/)?.[1] ?? '';

// POST   /api/report                    a product sends its totals (product key)
// GET    /api/ops/products              the console reads them (admin sign-in)
// POST   /api/ops/products/:id/key      make a new key, cancelling the old one
// DELETE /api/ops/products/:id/key      cancel the key
export async function handleApi(request, { store, isAdmin }) {
  const { pathname } = new URL(request.url);
  const token = bearer(request);

  if (pathname === '/api/report') {
    if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
    if (!token.startsWith('chipinn_')) return json({ error: 'Missing product key.' }, 401);
    const product = await store.productForKey(token);
    if (!product) return json({ error: 'This key is not valid.' }, 401);
    const text = await request.text();
    if (text.length > MAX_REPORT_BYTES) return json({ error: 'The report is too large.' }, 413);
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return json({ error: 'The report is not valid JSON.' }, 400);
    }
    const { metrics, error } = readReport(body);
    if (error) return json({ error }, 400);
    await store.save(product, metrics);
    return json({ ok: true });
  }

  if (pathname.startsWith('/api/ops/')) {
    if (!(await isAdmin(token))) return json({ error: 'Sign in with an admin account.' }, 401);
    if (pathname === '/api/ops/products' && request.method === 'GET') {
      return json({ products: await store.list(PRODUCTS) });
    }
    const id = pathname.match(/^\/api\/ops\/products\/([a-z0-9]+)\/key$/)?.[1];
    if (id && PRODUCTS.some((product) => product.id === id)) {
      if (request.method === 'POST') return json({ key: await store.createKey(id) });
      if (request.method === 'DELETE') {
        await store.cancelKey(id);
        return json({ ok: true });
      }
      return json({ error: 'Use POST or DELETE.' }, 405);
    }
  }
  return json({ error: 'Not found.' }, 404);
}
