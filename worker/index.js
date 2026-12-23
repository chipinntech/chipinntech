import { handleApi } from './api.js';
import { isAdminToken } from './auth.js';

export { OpsStore } from './store.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Google sign-in is approved for chipinntech.com only, so the console opens there.
    if (url.pathname === '/ops' && url.hostname === 'www.chipinntech.com') {
      return Response.redirect(`https://chipinntech.com/ops${url.search}`, 302);
    }
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await handleApi(request, { store: env.OPS_STORE.getByName('main'), isAdmin: isAdminToken });
    } catch (err) {
      console.error(err);
      return Response.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
    }
  },
};
