import { useMemo } from 'react';
import TableMovimientos from '../../../../components/Table/TableMovimientos';
import { fetchHistorialArchivoJudicial, HISTORICO_ARCHIVO_GRID_CONFIG } from 'shared/services/CarpetaService';
import useServerDataGrid from 'hooks/useServerDataGrid';

const estadoCarpetaLabel = (estado) => {
    const map = {
        ARCHIVO_JUDICIAL: 'Pendiente de recibir',
        ARCHIVO_JUDICIAL_RECIBIDO: 'Recibido',
        ARCHIVO_JUDICIAL_SOLICIT: 'Solicitado',
    };
    return map[estado] ?? estado;
};

const HistoricoTable = () => {
    const filterMapping = useMemo(() => HISTORICO_ARCHIVO_GRID_CONFIG.filterMapping, []);

    const {
        rows, rowCount, loading, errorFetch,
        page, setPage, pageSize, setPageSize,
        sortModel, setSortModel,
        filterModel, setFilterModel,
        q, setQ,
        handleRefresh,
    } = useServerDataGrid(fetchHistorialArchivoJudicial, {
        filterMapping,
        initialSort: [{ field: 'pn_id', sort: 'desc' }],
    });

    const columns = useMemo(() => [
        { field: 'folio', headerName: 'Folio', filterable: true, flex: 1 },
        { field: 'expediente', headerName: 'Expediente', filterable: true, flex: 1 },
        {
            field: 'estatus',
            headerName: 'Estado',
            filterable: true,
            flex: 1,
            renderCell: (params) => estadoCarpetaLabel(params.value),
        },
        { field: 'materia', headerName: 'Materia', filterable: true, flex: 1 },
        { field: 'tipoEntrada', headerName: 'Tipo de entrada', filterable: true, flex: 1 },
        {
            field: 'fechaRegistro',
            headerName: 'Fecha y hora',
            filterable: true,
            flex: 1,
            renderCell: (params) => new Date(params.row.fechaRegistro).toLocaleString(),
        },
    ], []);

    return (
        <TableMovimientos
            titleTable="Historial"
            onRefresh={handleRefresh}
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
            errorFetch={errorFetch}
            columns={columns}
        />
    );
};

export default HistoricoTable;
