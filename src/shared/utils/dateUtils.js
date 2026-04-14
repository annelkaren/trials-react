/**
 * Formatea un valor de fecha/timestamp con toLocaleString.
 * Devuelve `fallback` si el valor es nulo, vacío o inválido.
 *
 * @param {string|Date|number|null|undefined} dateValue
 * @param {string} [fallback="-"]
 * @returns {string}
 */
export const formatDate = (dateValue, fallback = "-") => {
  if (!dateValue) return fallback;
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? fallback : date.toLocaleString();
};

/**
 * Formatea sólo la parte de fecha (sin hora) con toLocaleDateString.
 *
 * @param {string|Date|number|null|undefined} dateValue
 * @param {string} [fallback="-"]
 * @returns {string}
 */
export const formatDateOnly = (dateValue, fallback = "-") => {
  if (!dateValue) return fallback;
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? fallback : date.toLocaleDateString();
};

/**
 * Formatea sólo la parte de hora con toLocaleTimeString.
 *
 * @param {string|Date|number|null|undefined} dateValue
 * @param {object} [options]  Opciones de toLocaleTimeString (ej. { hour: "2-digit", minute: "2-digit" })
 * @param {string} [fallback="-"]
 * @returns {string}
 */
export const formatTimeOnly = (dateValue, options = {}, fallback = "-") => {
  if (!dateValue) return fallback;
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? fallback : date.toLocaleTimeString([], options);
};
