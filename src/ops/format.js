export const number = (value, digits = 0) =>
  (Number(value) || 0).toLocaleString('en-GH', { maximumFractionDigits: digits });

export const money = (value) => {
  const n = Number(value) || 0;
  return `${n < 0 ? '-' : ''}₵${Math.abs(n).toLocaleString('en-GH', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
};

export const metricText = ({ value, unit }) =>
  unit === 'ghs' ? money(value) : unit === 'kwh' ? `${number(value, 1)} kWh` : number(value, 1);

export const today = () => new Date().toISOString().slice(0, 10);

export const dayText = (day) => {
  if (!day) return '';
  if (day === today()) return 'Today';
  if (day === new Date(Date.now() - 864e5).toISOString().slice(0, 10)) return 'Yesterday';
  const date = new Date(`${day}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? day : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
};

export const agoText = (time) => {
  const minutes = Math.max(0, Math.round((Date.now() - time) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

// 0244 000 000 becomes 233244000000, which WhatsApp needs.
export const whatsapp = (phone) => `https://wa.me/${phone.replace(/\D/g, '').replace(/^0/, '233')}`;

// Products report every hour, so three quiet hours means something is wrong.
const LATE_AFTER = 3 * 60 * 60 * 1000;
export const productStatus = ({ connected, days }) => {
  if (!connected) return { text: 'Not connected', tone: '' };
  if (!days.length) return { text: 'Waiting', tone: '' };
  return Date.now() - days[0].receivedAt > LATE_AFTER ? { text: 'Gone quiet', tone: 'bad' } : { text: 'Reporting', tone: 'good' };
};
