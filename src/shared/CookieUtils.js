/**
 * Utilidades para la gestión de cookies de forma nativa.
 */

/**
 * Obtiene el valor de una cookie por su nombre.
 * @param {string} name Nombre de la cookie.
 * @returns {string|null} Valor de la cookie o null si no existe.
 */
export const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
};

/**
 * Guarda una cookie con un nombre, valor y duración opcional.
 * @param {string} name Nombre de la cookie.
 * @param {string} value Valor a guardar.
 * @param {number} days Días de duración (por defecto 365).
 */
export const setCookie = (name, value, days = 365) => {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `; expires=${date.toUTCString()}`;
    document.cookie = `${name}=${value || ""}${expires}; path=/; SameSite=Lax`;
};
