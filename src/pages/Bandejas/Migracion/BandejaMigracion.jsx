import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import useDebounce from "../../../hooks/useDebounce";
import { fetchBandejaMigracion } from "./BandejaMigracionService";
import keycloakConf from "../../../api/keycloakConf";
import { Box, Button, Divider, Paper, Stack, TextField, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

export default function BandejaMigracion() {
    // Token (Keycloak)
    const { getToken } = useContext(keycloakConf);

    // Estado de tabla
    const [rows, setRows] = useState([]);
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // paginación v5
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(1);

    // orden v5
    const [sortModel, setSortModel] = useState([{ field: 'idMigracion', sort: 'desc' }]);

    // filtros del grid v5
    const [filterModel, setFilterModel] = useState({ items: [] });

    // filtros de barra (los que ya tienes)
    const [estado, setEstado] = useState('');
    const [juzgadoId, setJuzgadoId] = useState('');
    const [carpetaId, setCarpetaId] = useState('');
    const [expediente, setExpediente] = useState('');
    const [q, setQ] = useState('');

    const debouncedQ = useDebounce(q, 500);
    const debouncedExpediente = useDebounce(expediente, 500);

    const columns = useMemo(
        () => [
            { field: "expediente", headerName: "Expediente", width: 150, type: "String", filterable: true },
            { field: "estadoMigracion", headerName: "Estado", width: 160, sortable: true },
            { field: "observacionesMigracion", headerName: "Observaciones", flex: 1, minWidth: 240 },
            { field: "asignacionAnterior", headerName: "Asignación Anterior", width: 240 },
            { field: "puestoAsignacionAnterior", headerName: "Puesto Asignación", width: 240 },
            { field: "carpetaId", headerName: "Carpeta ID", width: 140, type: "number", sortable: true },
        ],
        []
    );

    // Mapea filtros del DataGrid → parámetros del backend
    const buildServerFiltersFromGrid = (model) => {
        const parsed = {};
        (model?.items || []).forEach((it) => {
            const { columnField, operatorValue, value } = it || {};
            if (value == null || value === '') return;

            // mapea columna → parámetro del back
            if (columnField === 'estadoMigracion') {
                parsed.estado = value;
            } else if (columnField === 'carpetaId') {
                // si necesitas validar operatorValue, hazlo aquí
                parsed.carpetaId = Number(value);
            } else if (columnField === 'observacionesMigracion') {
                parsed.q = value;
            } else if (columnField === 'asignacionAnterior' || columnField === 'puestoAsignacionAnterior') {
                parsed.q = value;
            }
        });
        return parsed;
    };

    const loadData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const token = getToken();
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel);

            const { rows: r, total } = await fetchBandejaMigracion({
                token,
                page,           // v5
                pageSize,       // v5
                sortModel,
                filters: {
                    estado: estado || undefined,
                    juzgadoId: juzgadoId ? Number(juzgadoId) : undefined,
                    carpetaId: carpetaId ? Number(carpetaId) : undefined,
                    expediente: debouncedExpediente || undefined,
                    q: debouncedQ || undefined,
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
    }, [getToken, page, pageSize, sortModel, filterModel, estado, juzgadoId, carpetaId, debouncedExpediente, debouncedQ]);

    useEffect(() => { loadData(); }, [loadData]);

    const resetFilters = () => {
        setEstado("");
        setJuzgadoId("");
        setCarpetaId("");
        setExpediente("");
        setQ("");
        setFilterModel({ items: [] });

    };

    return (
        <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
                🗂️ Bandeja de Migración
            </Typography>

            {/* Filtros superiores */}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mb: 2 }}>
                <TextField
                    label="Estado (enum/texto)"
                    value={estado}
                    onChange={(e) => {
                        setEstado(e.target.value);
                       
                    }}
                    size="small"
                    fullWidth
                />
                <TextField
                    label="Juzgado ID"
                    value={juzgadoId}
                    onChange={(e) => {
                        setJuzgadoId(e.target.value.replace(/\D/g, ""));
                    }}
                    size="small"
                    fullWidth
                    inputProps={{ inputMode: "numeric", pattern: "[0-9]*" }}
                />
                <TextField
                    label="Carpeta ID"
                    value={carpetaId}
                    onChange={(e) => {
                        setCarpetaId(e.target.value.replace(/\D/g, ""));
                       
                    }}
                    size="small"
                    fullWidth
                    inputProps={{ inputMode: "numeric", pattern: "[0-9]*" }}
                />
                <TextField
                    label="Expediente (like)"
                    value={expediente}
                    onChange={(e) => {
                        setExpediente(e.target.value);
                       
                    }}
                    size="small"
                    fullWidth
                />
                <TextField
                    label="Búsqueda avanzada (q)"
                    value={q}
                    onChange={(e) => {
                        setQ(e.target.value);
                       
                    }}
                    size="small"
                    fullWidth
                    placeholder="observaciones/asignación/puesto/expediente"
                />
                <Button variant="outlined" onClick={resetFilters}>
                    Limpiar
                </Button>
            </Stack>

            <Divider sx={{ mb: 2 }} />

            {/* Tabla */}
            <Box sx={{ height: 580, width: "100%" }}>
                <DataGrid
                    rows={rows}
                    columns={columns}
                    rowCount={rowCount}
                    loading={loading}
                    disableRowSelectionOnClick
                    getRowId={(row) => row.id}

                    // server-side
                    paginationMode="server"
                    sortingMode="server"
                    filterMode="server"

                    // paginación v5 (NO usar paginationModel aquí)
                    page={page}
                    onPageChange={(newPage) => setPage(newPage)}
                    pageSize={pageSize}
                    onPageSizeChange={(newSize) => setPageSize(newSize)}
                    rowsPerPageOptions={[1, 2, 3, 10, 20, 50]}  // 👈 ¡usa este nombre en v5!

                    // orden v5
                    sortModel={sortModel}
                    onSortModelChange={(m) => {
                        setSortModel(m);
                        setPage(0);
                    }}

                    // filtros v5
                    filterModel={filterModel}
                    onFilterModelChange={(m) => {
                        setFilterModel(m);
                        setPage(0);
                    }}
                />
            </Box>

            {error && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                    {error} 😞
                </Typography>
            )}
        </Paper>
    );
}
