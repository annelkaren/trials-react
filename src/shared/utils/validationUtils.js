/**
 * Navega al tab del primer campo con error.
 * @param {Object} errors - Objeto de errores de validación { "seccion.campo": mensaje }
 * @param {Object} tabsMap - Mapa de sección a índice de tab { "seccion": 0 }
 * @param {Function} handleTabChange - Función para cambiar el tab activo
 */
export function handleFirstErrorTab(errors, tabsMap, handleTabChange) {
  if (!Object.keys(errors).length) return;

  const firstErrorKey = Object.keys(errors)[0];
  const [sectionKey] = firstErrorKey.split(".");
  const tabIndex = tabsMap[sectionKey];

  if (tabIndex !== undefined) {
    handleTabChange(null, tabIndex);
  }
}
