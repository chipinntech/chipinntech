import base12 from '../../worker/reports/base12.sql?raw';
import base16 from '../../worker/reports/base16.sql?raw';
import unity from '../../worker/reports/unity.sql?raw';

const FILES = { base12, base16, unity };

// The code to run in the product's Supabase, or null if it can't report yet.
export const hasSetup = (id) => id in FILES;
export const setupCode = (id, key) => FILES[id].replace("'PASTE_KEY_HERE'", `'${key}'`);
