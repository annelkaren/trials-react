import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Tooltip } from '@mui/material';
import ApprovalIcon from '@mui/icons-material/Approval';
import PrintIcon from '@mui/icons-material/Print';
import { getCaratula, getSello } from '../../../Registro/Demanda/DemandaService';
import { useSnackbar } from '../../../../hooks/SnackbarProvider/SnackbarProvider';
import { downloadPdf } from '../../../../shared/Util';
import TableMovimientos from '../../../../components/Table/TableMovimientos';
import useDebounce from '../../../../hooks/useDebounce';
import { fetchHistorialRegistrosConFiltros } from '../CarpetaService';

const CarpetaTable = ({ token }) => {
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
                serviceUrl: "/api/workflow/bandeja/historial",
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

    const handleDownloadSello = async (item) => {
        try {
            const sello = await getSello(token, item.documentoId);
            downloadPdf(sello);
        } catch (error) {
            console.error('Error al generar el documento:', error);
            showSnackbar('¡Algo salió mal!', 'error');
        }
    }

    const handleDownloadCaratula = async (item) => {
        try {
            const caratula = await getCaratula(token, item.documentoId);
            downloadPdf(caratula);
        } catch (error) {
            console.error('Error al generar el documento:', error);
            showSnackbar('¡Algo salió mal!', 'error');
        }
    }

    const onRefresh = () => loadData();
    const actionColumn = useMemo(() => ({
        field: "acciones",
        headerName: "Acciones",
        sortable: false,
        filterable: false,
        flex: 1,
        renderCell: (params) => (<>
            <Tooltip title="Impresión de sello">
                <ApprovalIcon style={{ marginRight: '10px' }} className='icon-color' onClick={() => handleDownloadSello(params.row)} />
            </Tooltip>
            <Tooltip title="Impresión de carátula">
                <PrintIcon className='icon-color' onClick={() => handleDownloadCaratula(params.row)} />
            </Tooltip>
        </>

        )
    }));

    const extraColumns = [{
        field: "estaEnJuzgado",
        headerName: "Estado",
        sortable: false,
        filterable: false,
        flex: 1,
    }];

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
            actionColumn={actionColumn}
            extraColumns={extraColumns}
            columns={
                [{ field: "folio", headerName: "Folio", filterable: true, flex: 1 },
                { field: "expediente", headerName: "Expediente", filterable: true, flex: 1 },
                { field: "estaEnJuzgado", headerName: "Estado", filterable: true, flex: 1 },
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

        // prependColumns={[{ field: 'miExtra', headerName: 'Extra', width: 120 }]}
        // extraColumns={[{ field: 'otra', headerName: 'Otra', flex: 1 }]}
        // baseColumnsOptions={{ expediente: { width: 250 } }}
        />
    </>

    );
};

export default CarpetaTable;
