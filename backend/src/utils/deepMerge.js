const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Fusiona `overrides` sobre `base` sin mutar ninguno de los dos.
 * Los arreglos se reemplazan completos (no se fusionan elemento a elemento).
 */
export function deepMerge(base, overrides) {
  if (!isPlainObject(overrides)) return overrides === undefined ? structuredClone(base) : overrides;
  const result = structuredClone(base);
  for (const [key, value] of Object.entries(overrides)) {
    result[key] = isPlainObject(value) && isPlainObject(base?.[key]) ? deepMerge(base[key], value) : value;
  }
  return result;
}
