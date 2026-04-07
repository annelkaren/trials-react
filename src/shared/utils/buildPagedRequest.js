/**
 * Construye los URLSearchParams para una petición paginada al servidor (Spring Page).
 *
 * @param {object} options
 * @param {number} options.page          - Número de página 0-based
 * @param {number} options.pageSize      - Tamaño de página
 * @param {Array}  options.sortModel     - Modelo de ordenamiento: [{ field, sort }]
 * @param {object} options.filters       - Filtros a aplicar como query params
 * @param {object} options.sortFieldMap  - Mapa de campo DataGrid → campo del servidor
 * @returns {URLSearchParams}
 */
export function buildPagedParams({ page = 0, pageSize = 25, sortModel = [], filters = {}, sortFieldMap = {} }) {
    const params = new URLSearchParams();
    params.set("page", page);
    params.set("size", pageSize);

    if (Array.isArray(sortModel)) {
        sortModel.forEach(({ field, sort }) => {
            if (!field || !sort) return;
            const mapped = sortFieldMap[field] || field;
            params.append("sort", `${mapped},${sort}`);
        });
    }

    Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            params.set(key, value);
        }
    });

    return params;
}

/**
 * Parsea la respuesta paginada del servidor (formato Spring Page).
 * Espera { content: [...], page: { totalElements, number, size, totalPages } }.
 *
 * @param {object} data             - Respuesta del servidor
 * @param {number} fallbackPage     - Página de respaldo si no viene en la respuesta
 * @param {number} fallbackPageSize - Tamaño de página de respaldo
 * @returns {{ rows, total, page, pageSize, totalPages }}
 */
export function parsePagedResponse(data, fallbackPage = 0, fallbackPageSize = 25) {
    const pageMeta = data.page || {};
    const content = Array.isArray(data.content) ? data.content : [];
    return {
        rows: content,
        total: pageMeta.totalElements ?? 0,
        page: pageMeta.number ?? fallbackPage,
        pageSize: pageMeta.size ?? fallbackPageSize,
        totalPages:
            pageMeta.totalPages ??
            Math.ceil((pageMeta.totalElements || 0) / (pageMeta.size || fallbackPageSize)),
    };
}
