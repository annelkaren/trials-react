import { Box, Stack, Tooltip } from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import { fetchList, fetchListConFiltros } from "shared/services/BandejaRecepcionService";
import RecepcionTable from "./RecepcionTable";
import SearchInput from "../../../components/Search/SearchInput";
import IndicadoresComponent from "../../../components/Indicadores/Indicadores";
import TableMovimientos from "components/Table/TableMovimientos";
import useDebounce from "hooks/useDebounce";
import { render } from "@testing-library/react";

const RecepcionList = () => {
    const [bandejas, setData] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [pageable, setPageable] = useState([]);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const indicadoresRef = useRef(); // Crear referencia para el componente hijo
    const [enterPressed, setEnterPressed] = useState(false);

    // Estado de tabla
    const [rows, setRows] = useState([]);
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // paginación v5
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);

    // orden v5
    const [sortModel, setSortModel] = useState([{ field: 'id', sort: 'desc' }]);

    // filtros del grid v5
    const [filterModel, setFilterModel] = useState({ items: [] });

    // filtros de barra 
    const [q, setQ] = useState('');
    // espera 500 milisegudnos para ejecutar la consulta despues del ultimo tipeo, esto para no saturar a la API con llamados por cada tipeo.
    const debouncedQ = useDebounce(q, 500);
    const columnsTable = [
        { field: 'folio', headerName: 'Folio', flex: 1 },
        { field: 'expediente', headerName: 'No. Expediente', flex: 1 },
        { field: 'tipoEntrada', headerName: 'Tipo de entrada', flex: 1 },
        { field: 'origen', headerName: 'Origen', flex: 1 },
        { field: 'concepto', headerName: 'Motivo turnado', flex: 1 },
        { field: 'fechaHoraEnvio', headerName: 'Fecha y hora de envío', flex: 1 }
    ]

    const actionColumn = useMemo(() => ({
        field: "acciones",
        headerName: "Acciones",
        sortable: false,
        filterable: false,
        flex: 1,
        renderCell: (params) => (<>

        </>

        )
    }));

    useEffect(() => {
        loadBandejas();
    }, [page, rowsPerPage]);

    const buildServerFiltersFromGrid = (model) => {
        const parsed = {};
        (model?.items || []).forEach((it) => {
            const { columnField, value } = it || {};
            if (value == null || value === '') return;

            // mapea columna → parámetro del back
            switch (columnField) {
                case 'folio':
                    parsed.folio = value;
                    break;
                case 'expediente':
                    parsed.expediente = value;
                    break;
                case 'tipoEntrada':
                    parsed.tipoEntrada = value;
                    break;
                case 'origen':
                    parsed.origen = value;
                    break;
                case 'concepto':
                    parsed.concepto = value;
                    break;
                case 'fechaHoraEnvio':
                    parsed.fechaHoraEnvio = value;
                    break;

                default: parsed.q = value;
            }

        });
        return parsed;
    };

    const loadBandejas = async (filter = "") => {
        setLoading(true);
        setError('');
        try {
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel);
            const { rows, total } = await fetchListConFiltros({
                page,
                pageSize,
                sortModel,
                filters: {
                    key: debouncedQ || undefined,
                    ...serverFiltersFromGrid,
                },
            });

            setRows(rows);
            setRowCount(total);
        } catch (error) {
            console.error(error);
            setError('No se pudo cargar la bandeja.');
        } finally {
            setLoading(false);
        }


     
        try {
            const bandejaData = await fetchList(page, rowsPerPage, '', searchQuery, filter);
            setData(bandejaData.content);
            setPageable(bandejaData.page)

            if (bandejaData.content.length === 0) {
                setSearchQuery("");
            }

        } catch (error) {
            console.error('Error cargando registros:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        setSearchQuery('');
        setPage(0);
        loadBandejas();
        indicadoresRef.current.loadIndicadores();
    };

    return (
        <>
            <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">

                <IndicadoresComponent
                    ref={indicadoresRef}
                    isRecepcion={true}
                />

                <Box flexBasis="300px" ml={2}>
                    <SearchInput
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar..."
                        tooltipTitle="Escriba para buscar"
                        onKeyDown={(e) => e.key === 'Enter' && loadBandejas() && setEnterPressed(prev => !prev)}
                    />
                </Box>
            </Box>
            <Box>
                <RecepcionTable
                    bandejas={bandejas}
                    loadBandejas={loadBandejas}
                    pageable={pageable}
                    page={page}
                    setPage={setPage}
                    rowsPerPage={rowsPerPage}
                    setRowsPerPage={setRowsPerPage}
                    handleRefresh={handleRefresh}
                    searchQuery={searchQuery}
                    triggerSearch={enterPressed}
                    setSearchQuery={setSearchQuery}

                />

                <TableMovimientos
                    titleTable={"Bandeja de recepción"}
                    onRefresh={loadBandejas}
                    q={q}
                    setQ={setQ}
                    rows={rows}
                    rowCount={rowCount}
                    loading={loading}
                    getRowId={(row) => row.id}
                    page={page}
                    setPage={setPage}
                    pageSize={pageSize}
                    setPageSize={setPageSize}
                    sortModel={sortModel}
                    setSortModel={setSortModel}
                    filterModel={filterModel}
                    setFilterModel={setFilterModel}
                    errorFetch={error}
                    columns={columnsTable}
                    actionColumn={actionColumn}
                />
            </Box>


        </>
    )
};

export default RecepcionList;