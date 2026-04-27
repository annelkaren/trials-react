import { useCallback, useEffect, useMemo, useState } from "react";
import useDebounce from "./useDebounce";
import { buildServerFiltersFromGrid } from "../shared/utils/gridServerFilterUtils";

/**
 * Hook que encapsula el patrón estándar de fetch + paginación server-side
 * usado en todos los componentes que usan TableMovimientos.
 *
 * @param {Function} fetchFn  - Función del servicio: ({ page, pageSize, sortModel, filters }) => Promise<{ rows, total }>
 * @param {object}   options
 * @param {object}   options.filterMapping  - Mapeo de campos del grid a parámetros del servidor (ver buildServerFiltersFromGrid)
 * @param {Array}    options.initialSort    - Valor inicial de sortModel, ej. [{ field: 'id', sort: 'desc' }]
 * @param {number}   options.initialPageSize - Tamaño de página inicial (default 25)
 * @param {object}   options.extraFilters   - Filtros adicionales del componente (ej. estado, juzgadoId, expediente).
 *                                            Deben ser un objeto memoizado (useMemo) por el padre.
 *
 * @returns {{
 *   rows, rowCount, loading, errorFetch,
 *   paginationModel, onPaginationModelChange,
 *   sortModel, setSortModel,
 *   filterModel, setFilterModel,
 *   q, setQ,
 *   loadList, handleRefresh
 * }}
 */
const useServerDataGrid = (fetchFn, { filterMapping = {}, initialSort = [], initialPageSize = 25, extraFilters = null } = {}) => {
    const [rows, setRows] = useState([]);
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [errorFetch, setErrorFetch] = useState("");

    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: initialPageSize });
    const [sortModel, setSortModel] = useState(initialSort);
    const [filterModel, setFilterModel] = useState({ items: [] });
    const [q, setQ] = useState("");
    const debouncedQ = useDebounce(q, 500);

    const stableFilterMapping = useMemo(() => filterMapping, []); // eslint-disable-line react-hooks/exhaustive-deps
    const stableExtraFilters = useMemo(() => extraFilters, [extraFilters]); // eslint-disable-line react-hooks/exhaustive-deps

    const loadList = useCallback(async () => {
        setLoading(true);
        setErrorFetch("");
        try {
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, stableFilterMapping);
            const { rows: fetchedRows, total } = await fetchFn({
                page: paginationModel.page,
                pageSize: paginationModel.pageSize,
                sortModel,
                filters: {
                    key: debouncedQ || undefined,
                    ...serverFiltersFromGrid,
                    ...(stableExtraFilters ?? {}),
                },
            });
            setRows(fetchedRows);
            setRowCount(total);
        } catch (e) {
            console.error(e);
            setErrorFetch("No se pudo cargar la bandeja.");
        } finally {
            setLoading(false);
        }
    }, [fetchFn, paginationModel, sortModel, filterModel, debouncedQ, stableFilterMapping, stableExtraFilters]);

    useEffect(() => {
        loadList();
    }, [loadList]);

    const onPaginationModelChange = useCallback((newModel) => {
        setPaginationModel(newModel);
    }, []);

    const handleRefresh = useCallback(() => {
        setPaginationModel((prev) => ({ page: 0, pageSize: prev.pageSize }));
        setQ("");
        setFilterModel({ items: [] });
    }, []);

    return {
        rows, rowCount, loading, errorFetch,
        paginationModel, onPaginationModelChange,
        sortModel, setSortModel,
        filterModel, setFilterModel,
        q, setQ,
        loadList,
        handleRefresh,
    };
};

export default useServerDataGrid;
