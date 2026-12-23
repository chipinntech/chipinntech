// The products that can report, and what a report may contain.
export const PRODUCTS = [
  { id: 'unity', name: 'Unity Meters' },
  { id: 'base16', name: 'Base16' },
  { id: 'base12', name: 'Base 12' },
  { id: 'base8', name: 'Base 8' },
];

const UNITS = ['count', 'ghs', 'kwh'];
export const MAX_REPORT_BYTES = 4096;

// Returns clean metrics, or an { error }. Values must be numbers, so a product
// can't send names, phone numbers or messages by mistake.
export function readReport(body) {
  const metrics = body?.metrics;
  if (!Array.isArray(metrics) || metrics.length < 1 || metrics.length > 8) {
    return { error: 'Send between 1 and 8 metrics.' };
  }
  const clean = [];
  for (const metric of metrics) {
    const { key, label, value, unit = 'count' } = metric ?? {};
    if (typeof key !== 'string' || !/^[a-z][a-z0-9_]{0,31}$/.test(key)) return { error: 'Each metric needs a short key such as revenue_today.' };
    if (typeof label !== 'string' || !/^[A-Za-z][A-Za-z ]{0,27}$/.test(label)) return { error: `The label for ${key} must be letters only, up to 28.` };
    if (typeof value !== 'number' || !Number.isFinite(value)) return { error: `The value for ${key} must be a number.` };
    if (!UNITS.includes(unit)) return { error: `The unit for ${key} must be one of ${UNITS.join(', ')}.` };
    if (clean.some((m) => m.key === key)) return { error: `${key} appears twice.` };
    clean.push({ key, label, value, unit });
  }
  return { metrics: clean };
}
