export const clone = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));

export const isEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Identificador corto y legible para filas nuevas. */
export const uid = (prefix = 'id') => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

/** Ajusta un arreglo a n elementos repitiendo el último valor. */
export const resize = (arr, n, fill = 0) =>
  Array.from({ length: n }, (_, i) => (i < arr.length ? arr[i] : arr.length ? arr[arr.length - 1] : fill));
