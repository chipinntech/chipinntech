import { handleApi } from './api.js';
import { isAdminToken } from './auth.js';

export { OpsStore } from './store.js';

export default {
  async fetch(request, env) {
    if (!new URL(request.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await handleApi(request, { store: env.OPS_STORE.getByName('main'), isAdmin: isAdminToken });
    } catch (err) {
      console.error(err);
      return Response.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
    }
  },
};
