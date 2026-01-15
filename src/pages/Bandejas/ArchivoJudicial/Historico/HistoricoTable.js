import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { getCaratula, getSello } from '../../../Registro/Demanda/DemandaService';
import { useSnackbar } from '../../../../hooks/SnackbarProvider/SnackbarProvider';
import { downloadPdf } from '../../../../shared/Util';
import TableMovimientos from '../../../../components/Table/TableMovimientos';
import useDebounce from '../../../../hooks/useDebounce';
import { fetchHistorialRegistrosConFiltros } from '../../Carpeta/CarpetaService';

const HistoricoTable = ({ token }) => {
    // Estado de tabla
    const [rows, setRows] = useState([]);
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const estadoCarpetaLabel = (estado) => {
        const map = {
            ARCHIVO_JUDICIAL: "Pendiente de recibir",
        };

        return map[estado] ?? estado;
    };
    // paginación v5
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);

    // orden v5
    const [sortModel, setSortModel] = useState([{ field: 'pn_id', sort: 'desc' }]);

    // filtros del grid v5
    const [filterModel, setFilterModel] = useState({ items: [] });

    // filtros de barra 
    const [q, setQ] = useState('');
    // espera 500 milisegudnos para ejecutar la consulta despues del ultimo tipeo, esto para no saturar a la API con llamados por cada tipeo.
    const debouncedQ = useDebounce(q, 500);

    const { showSnackbar } = useSnackbar();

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
                case 'materia':
                    parsed.materia = value;
                    break;
                case 'tipoEntrada':
                    parsed.tipoEntrada = value;
                    break;
                case 'organoJurisdiccional':
                    parsed.organoJurisdiccional = value;
                    break;
                case 'fechaRegistro':
                    parsed.fechaRegistro = value;
                    break;

                default: parsed.q = value;
            }

        });
        return parsed;
    };

    const loadData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel);

            const { rows: r, total } = await fetchHistorialRegistrosConFiltros({
                serviceUrl: "/api/workflow/archivojudicial/historico",
                token,
                page,
                pageSize,
                sortModel,
                filters: {
                    key: debouncedQ || undefined,
                    ...serverFiltersFromGrid,
                },
            });

            setRows(r);
            setRowCount(total);
        } catch (e) {
            console.error(e);
            setError('No se pudo cargar la bandeja.');
        } finally {
            setLoading(false);
        }
    }, [token, page, pageSize, sortModel, filterModel, debouncedQ]);

    useEffect(() => { loadData(); }, [loadData]);


    const onRefresh = () => loadData();

    return (<>
        <TableMovimientos
            titleTable={"Historial"}
            onRefresh={onRefresh}
            q={q}
            setQ={setQ}
            rows={rows}
            rowCount={rowCount}
            loading={loading}
            getRowId={(row) => row.movimientoId}
            page={page}
            setPage={setPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            sortModel={sortModel}
            setSortModel={setSortModel}
            filterModel={filterModel}
            setFilterModel={setFilterModel}
            errorFetch={error}
            columns={
                [{ field: "folio", headerName: "Folio", filterable: true, flex: 1 },
                { field: "expediente", headerName: "Expediente", filterable: true, flex: 1 },
                { 
                    field: "estatus", 
                    headerName: "Estado", 
                    filterable: true, 
                    flex: 1,
                    renderCell: (params) => estadoCarpetaLabel(params.value) },
                { field: "materia", headerName: "Materia", filterable: true, flex: 1 },
                { field: "tipoEntrada", headerName: "Tipo de entrada", filterable: true, flex: 1 },
                {
                    field: "fechaRegistro",
                    headerName: "Fecha y hora",
                    filterable: true,
                    flex: 1,
                    renderCell: (params) => <>{new Date(params.row.fechaRegistro).toLocaleString()}</>,
                },]
            }
        />
    </>

    );
};

export default HistoricoTable;
