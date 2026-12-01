const LOCALE = 'es-BO';

let currency = 'Bs';

/** El símbolo monetario lo define cada proyecto. */
export const setCurrency = (symbol) => {
  currency = symbol || 'Bs';
};
export const getCurrency = () => currency;

const nf = (opts) => new Intl.NumberFormat(LOCALE, opts);
const fmt2 = nf({ minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt0 = nf({ maximumFractionDigits: 0 });
const fmtCompact = nf({ notation: 'compact', maximumFractionDigits: 1 });

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Bs 1.234,56 — "n/d" para valores nulos. */
export const money = (v, { decimals = 2, sign = false } = {}) => {
  if (!isNum(v)) return 'n/d';
  const f = decimals === 0 ? fmt0 : fmt2;
  const prefix = sign && v > 0 ? '+' : v < 0 ? '−' : '';
  return `${prefix}${currency} ${f.format(Math.abs(v))}`;
};

/** Bs 173,1 mil */
export const moneyCompact = (v, symbol = currency) =>
  isNum(v) ? `${v < 0 ? '−' : ''}${symbol} ${fmtCompact.format(Math.abs(v))}` : 'n/d';

export const number = (v, decimals = 2) =>
  isNum(v) ? nf({ minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v) : 'n/d';

export const integer = (v) => (isNum(v) ? fmt0.format(v) : 'n/d');

export const percent = (v, decimals = 2, { sign = false } = {}) => {
  if (!isNum(v)) return 'n/d';
  const s = nf({ minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v * 100);
  return `${sign && v > 0 ? '+' : ''}${s}%`;
};

export const years = (v) => (isNum(v) ? `${number(v, 2)} años` : 'No recupera');

export const ratio = (v) => (isNum(v) ? number(v, 2) : 'n/d');

/** Formatea según un tipo declarativo usado en tablas. */
export const byType = (v, type) => {
  switch (type) {
    case 'moneda':
    case 'money':
      return money(v);
    case 'porcentaje':
    case 'percent':
      return percent(v);
    case 'anios':
      return years(v);
    case 'ratio':
      return ratio(v);
    case 'int':
      return integer(v);
    case 'text':
      return v ?? '';
    default:
      return number(v);
  }
};

export const toneOf = (v) => (!isNum(v) ? 'neutral' : v > 0 ? 'positive' : v < 0 ? 'negative' : 'neutral');

export const yearLabels = (n) => Array.from({ length: n }, (_, i) => `Año ${i + 1}`);
export const yearLabels0 = (n) => ['Año 0', ...yearLabels(n)];
export const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const MONTHS_LONG = Array.from({ length: 12 }, (_, i) => `Mes ${i + 1}`);

export const relativeTime = (iso) => {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'hace un momento';
  if (diff < 3600) return `hace ${Math.round(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.round(diff / 3600)} h`;
  return new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
};
