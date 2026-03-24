/**
 * Genera la clave completa en localStorage concatenando baseKey y subKey
 * 
 * @param {string} baseKey - Clave raíz del módulo (ej. "bandejaAsignados")
 * @param {string} subKey - Subclave dinámica (ej. "cart", "selected")
 * @returns {string} Clave completa para localStorage
 */
export const buildKey = (baseKey, subKey = "") =>
  subKey ? `${baseKey}:${subKey}` : baseKey;

/**
 * Guarda un valor en localStorage con clave compuesta baseKey + subKey
 * @param {string} baseKey - Clave raíz del módulo
 * @param {string} subKey - Subclave dinámica
 * @param {*} value - Valor a guardar (se serializa a JSON)
 */
export const saveInLocalStorage = (baseKey, subKey, value) => {
  try {
    localStorage.setItem(buildKey(baseKey, subKey), JSON.stringify(value));
  } catch (err) {
    console.error("⛔ Error guardando en localStorage:", err);
  }
};

/**
 * Carga un valor de localStorage por clave compuesta baseKey + subKey
 * Devuelve fallback si no existe o error
 * 
 * @param {string} baseKey - Clave raíz del módulo
 * @param {string} subKey - Subclave dinámica
 * @param {*} fallback - Valor por defecto si no existe
 * @returns {*} Valor cargado de localStorage o fallback
 */
export const loadFromLocalStorage = (baseKey, subKey, fallback = []) => {
  try {
    const data = localStorage.getItem(buildKey(baseKey, subKey));
    return data ? JSON.parse(data) : fallback;
  } catch (err) {
    console.error("⛔ Error leyendo localStorage:", err);
    return fallback;
  }
};

/**
 * Borra un valor de localStorage por clave compuesta baseKey + subKey
 * 
 * @param {string} baseKey - Clave raíz del módulo
 * @param {string} subKey - Subclave dinámica
 */
export const removeFromLocalStorage = (baseKey, subKey) => {
  localStorage.removeItem(buildKey(baseKey, subKey));
};
