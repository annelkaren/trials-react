import { buildDateRangeFromGridItem } from "@/shared/utils/gridDateFilterUtils";

/**
 * Verifica si un valor de filtro es significativo (no nulo, vacío ni solo espacios).
 * Para arreglos, exige al menos un elemento con valor.
 *
 * @param {*} value
 * @returns {boolean}
 */
function hasMeaningfulValue(value) {
  if (value == null) return false;
  if (Array.isArray(value)) {
    return value.some((item) => item != null && String(item).trim() !== "");
  }
  return String(value).trim() !== "";
}

/**
 * Resuelve cómo traducir un ítem de filtro del DataGrid al parámetro de servidor
 * correspondiente, según el tipo de mapping configurado.
 *
 * Tipos de mapping soportados:
 *
 * 1. **string** — mapeo directo de columna a parámetro del servidor.
 *    Ejemplo: `nombre: "nombre"` → envía `{ nombre: value }`
 *
 * 2. **function** — el mapping es una función que recibe el filterItem completo
 *    y devuelve un objeto `{ paramServidor: value }`.
 *    Útil para transformaciones complejas del valor antes de enviarlo.
 *
 * 3. **object { type: "dateRange", rangeBuilder? }** — para columnas de fecha.
 *    Usa `buildDateRangeFromGridItem` por defecto o un `rangeBuilder` personalizado.
 *    El resultado es un objeto con los parámetros de rango (ej. `fechaDesde`, `fechaHasta`).
 *
 * 4. **object { param: string }** — alias explícito del parámetro de servidor.
 *    Equivalente al tipo string pero con sintaxis de objeto.
 *
 * @param {string|Function|Object|null} mapping  Configuración del mapeo para la columna
 * @param {Object} item  El ítem de filtro del DataGrid (`{ columnField, operatorValue, value }`)
 * @returns {Object|null}  Objeto `{ paramServidor: value }` o null si no aplica
 */
function resolveFilterMapping(mapping, item) {
  if (!mapping) return null;

  if (typeof mapping === "function") {
    return mapping(item);
  }

  if (typeof mapping === "string") {
    return { [mapping]: item?.value };
  }

  if (mapping.type === "dateRange") {
    const rangeBuilder = mapping.rangeBuilder || buildDateRangeFromGridItem;
    return rangeBuilder(item);
  }

  if (mapping.param) {
    return { [mapping.param]: item?.value };
  }

  return null;
}

/**
 * Convierte el filterModel del DataGrid (MUI v5) en un objeto de parámetros
 * de filtro listos para enviar al servidor.
 *
 * ## Flujo de funcionamiento
 *
 * 1. Itera los ítems activos del `filterModel`.
 * 2. Para cada ítem, busca el `columnField` en `mappingConfig`.
 * 3. Si existe un mapping → resuelve el parámetro de servidor con `resolveFilterMapping`.
 * 4. Si **no** existe mapping → usa `fallbackKey` (por defecto `"q"`) como búsqueda global.
 * 5. Ignora valores vacíos, nulos o de solo espacios.
 *
 * ## Regla crítica de nomenclatura
 *
 * Las claves de `mappingConfig` DEBEN coincidir exactamente con el `field`
 * de la columna en el DataGrid.
 *
 * ```js
 * // ✅ Correcto — la clave "estado" coincide con column.field = "estado"
 * const gridFilterMapping = { estado: "estatus" };
 *
 * // ❌ Incorrecto — la clave "estatus" no coincide con column.field = "estado"
 * const gridFilterMapping = { estatus: "estatus" };
 * ```
 *
 * Cuando las claves no coinciden, el filtro cae silenciosamente al `fallbackKey`
 * en lugar de enviarse como parámetro específico.
 *
 * ## Ejemplo de uso
 *
 * ```js
 * const gridFilterMapping = {
 *   nombre: "nombre",                                // string → directo
 *   estado: "estatus",                               // string → renombrado
 *   materia: "materia.nombre",                       // string → campo anidado
 *   fechaRegistro: {                                 // dateRange → rango de fechas
 *     type: "dateRange",
 *     rangeBuilder: buildDateRangeFromGridItem,
 *   },
 * };
 *
 * const filters = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
 * // Resultado: { nombre: "...", estatus: "ACTIVE", "materia.nombre": "...", fechaDesde: "...", fechaHasta: "..." }
 * ```
 *
 * @param {Object} filterModel       Modelo de filtros del DataGrid: `{ items: [{ field, operator, value }] }`
 * @param {Object} mappingConfig     Mapa de columna → parámetro servidor. Las claves son los `field` de las columnas.
 * @param {Object} [options]
 * @param {string} [options.fallbackKey="q"]  Parámetro de búsqueda global para columnas sin mapping explícito.
 *                                            Pasar `null` para deshabilitar el fallback.
 * @returns {Object}  Objeto con los parámetros de filtro para pasar al servicio.
 */
export function buildServerFiltersFromGrid(filterModel, mappingConfig = {}, options = {}) {
  const { fallbackKey = "q" } = options;
  const parsed = {};

  (filterModel?.items || []).forEach((item) => {
    const columnField = item?.field ?? item?.columnField; // v7: field, v5 legacy: columnField
    if (!columnField || !hasMeaningfulValue(item?.value)) return;

    const mapping = mappingConfig[columnField];
    const resolved = resolveFilterMapping(mapping, item);

    if (resolved && typeof resolved === "object") {
      Object.entries(resolved).forEach(([key, value]) => {
        if (!hasMeaningfulValue(value)) return;
        parsed[key] = value;
      });
      return;
    }

    if (fallbackKey) {
      parsed[fallbackKey] = item.value;
    }
  });

  return parsed;
}
