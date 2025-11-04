import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import useDebounce from "../../../hooks/useDebounce";
import { fetchBandejaMigracion, migrarDocumentosExpediente, turnarExpedienteMigrado } from "./BandejaMigracionService";
import keycloakConf from "../../../api/keycloakConf";
import { Box, Divider, IconButton, InputAdornment, Paper, Stack, TextField, Tooltip, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import SendIcon from '@mui/icons-material/Send';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import ModalTurnadoMigracion from "../../../components/Modal/ModalTurnadoMigracion";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import ImportExportIcon from '@mui/icons-material/ImportExport';
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";

function WrappedCell({ value }) {
    return (
        <Box
            sx={{
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                overflow: "visible",
                textOverflow: "unset",
                lineHeight: 1.25,
            }}
        >
            {value ?? ""}
        </Box>
    );
}

function TopBar({ title = "Bandeja de Migración", onRefresh, q, setQ }) {
    return (
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="h6" fontWeight={700}> {title}</Typography>
                <Tooltip title="Recargar">
                    <IconButton size="small" onClick={onRefresh}>
                        <RefreshIcon />
                    </IconButton>
                </Tooltip>
            </Stack>

            <TextField
                size="small"
                placeholder="Buscar…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                sx={{ width: 320 }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    ),
                }}
            />
        </Stack>
    );
}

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
    const [pageSize, setPageSize] = useState(5);

    // orden v5
    const [sortModel, setSortModel] = useState([{ field: 'idMigracion', sort: 'desc' }]);

    // filtros del grid v5
    const [filterModel, setFilterModel] = useState({ items: [] });

    // filtros de barra
    const [estado, setEstado] = useState('');
    const [juzgadoId, setJuzgadoId] = useState('');
    const [expediente, setExpediente] = useState('');
    const [q, setQ] = useState('');

    const debouncedQ = useDebounce(q, 500);
    const debouncedExpediente = useDebounce(expediente, 500);

    //Modal
    const [openModal, setOpenModal] = useState(false);
    const [expedientesSelected, setExpedientesSelected] = useState([]);
    const { showSnackbar } = useSnackbar();
    const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
    const [handleAccion, setHandleAccion] = useState(() => () => { });
    const [messageDialog, setMessageDialog] = useState('');
    const [titleModal, setTitleModal] = useState('');

    const columns = useMemo(
        () => [
            { field: "expediente", headerName: "Expediente", width: 150, type: "String", filterable: true },
            { field: "migradoPor", headerName: "Migrado por", flex: 1, minWidth: 240 },
            { field: "estadoMigracion", headerName: "Estado", width: 200, sortable: true, renderCell: (params) => <WrappedCell value={params.value} /> },
            { field: "observacionesMigracion", headerName: "Observaciones", flex: 1, minWidth: 240, renderCell: (params) => <WrappedCell value={params.value} /> },
            { field: "asignacionAnterior", headerName: "Asignación Anterior", width: 240 },
            { field: "puestoAsignacionAnterior", headerName: "Puesto Asignación", width: 240, renderCell: (params) => <WrappedCell value={params.value} />, },
            {
                field: "acciones",
                headerName: "Acciones",
                sortable: false,
                filterable: false,
                width: 140,
                renderCell: (params) => (

                    <>
                        {params.row.estadoMigracion === "Migración completada" &&
                            (
                                <Tooltip title="Turnar">
                                    <SendIcon
                                        style={{ marginRight: '10px', cursor: 'pointer' }}
                                        className="icon-color"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleSingleTurnar(params.row)
                                        }}
                                    />
                                </Tooltip>
                            )}

                        {params.row.estadoMigracion === "Expediente migrado" && (

                            <Tooltip title="Migrar expediente completo">
                                <ImportExportIcon
                                    style={{ marginRight: '10px', cursor: 'pointer' }}
                                    className="icon-color"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenConfirmationModal(true);
                                        setMessageDialog("¿Desea migrar el expediente completo?");
                                        setTitleModal("Migrar expediente completo");
                                        setHandleAccion(() => async() => await handleMigrarExpediente(params.row));
                                    }}
                                />
                            </Tooltip>
                        )}

                        {params.row.estadoMigracion === "Expediente no migrado" && (

                            <Tooltip title="Eliminar">
                                <HighlightOffIcon
                                    style={{ marginRight: '10px', color: 'red' }}

                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleEliminar(params.row)
                                    }}
                                />
                            </Tooltip>
                        )}
                    </>
                ),
            }
        ],
        []
    );

    const handleEliminar = (data) => {
    }

    const handleMigrarExpediente = async (data) => {
        const payload = { migracionId: data.idMigracion }

        try {
            const request = await migrarDocumentosExpediente(getToken(), payload);
            if (request.status === 200 || request.status === 201) {
                console.log(request);

                showSnackbar(request.data.message);
                onRefresh();
            }

        } catch (error) {
            console.log(error);
            const errorResponse = error.response.data[0].message ? error.response.data[0].message : "Ha ocurrido un error";
            showSnackbar(errorResponse, "error");

        }


    }


    const handleSingleTurnar = (item) => {
        setExpedientesSelected([item]);
        setOpenModal(true);
    };

    const turnarExpediente = async (item) => {
        try {
            const data = {
                migracionId: item.idMigracion,
                personaId: item.personaId
            }

            const token = getToken();
            const response = await turnarExpedienteMigrado(token, data);

            if (response.status === 200 || response.status === 201) {
                showSnackbar("Expediente turnado exitosamente");
                onRefresh();
                setOpenModal(false);
            }
        } catch (error) {
            console.log(error);
            const errorResponse = error.response.data[0].message ? error.response.data[0].message : "Ha ocurrido un error";
            showSnackbar(errorResponse, "error");
        }

    }

    const onRefresh = () => {
        setPage(0);
        loadData();

    };

    // Mapea filtros del DataGrid → parámetros del backend
    const buildServerFiltersFromGrid = (model) => {
        const parsed = {};
        (model?.items || []).forEach((it) => {
            const { columnField, operatorValue, value } = it || {};
            if (value == null || value === '') return;

            // mapea columna → parámetro del back
            if (columnField === 'estadoMigracion') {
                parsed.estado = value;
            } else if (columnField === 'observacionesMigracion') {
                parsed.q = value;
            } else if (columnField === 'asignacionAnterior' || columnField === 'puestoAsignacionAnterior') {
                parsed.q = value;
            } else if (columnField === 'expediente') {
                parsed.expediente = value;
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
    }, [getToken, page, pageSize, sortModel, filterModel, estado, juzgadoId, debouncedExpediente, debouncedQ]);

    useEffect(() => { loadData(); }, [loadData]);

    const resetFilters = () => {
        setEstado("");
        setJuzgadoId("");
        setExpediente("");
        setQ("");
        setFilterModel({ items: [] });
        setPage(0);
    };

    return (<>
        <Paper elevation={2} sx={{ p: 2 }}>
            <TopBar title="Bandeja de migración" onRefresh={onRefresh} q={q} setQ={setQ} />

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
                    showToolbar
                    sx={{
                        borderRadius: 2,
                        boxShadow: "0 3px 20px rgba(0,0,0,0.06)",
                        "& .MuiDataGrid-columnHeaders": {
                            bgcolor: "#5E5E68", // gris pizarra
                            color: "#fff",
                            fontWeight: 700,
                            borderTopLeftRadius: 10,
                            borderTopRightRadius: 10,
                        },
                        "& .MuiDataGrid-iconSeparator": { display: "none" },
                        "& .MuiDataGrid-columnHeader, & .MuiDataGrid-cell": {
                            borderBottom: "1px solid #eee",
                        },
                        "& .MuiDataGrid-row:nth-of-type(odd)": {
                            backgroundColor: "#FAFAFC",   // zebra suave
                        },
                        "& .MuiDataGrid-footerContainer": {
                            borderTop: "none",
                            backgroundColor: "#fff",
                        },
                    }}
                    rowHeight={72}

                />
            </Box>

            {error && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                    {error}
                </Typography>
            )}
        </Paper>

        <ModalTurnadoMigracion
            openModal={openModal}
            onClose={() => { setOpenModal(false); }}
            expedientes={expedientesSelected}
            onSubmit={(data) => { turnarExpediente(data) }}

        />

        <ConfirmationModal
            open={openConfirmationModal}
            onClose={() => { setOpenConfirmationModal(false); }}
            onConfirm={handleAccion}
            message={messageDialog}
            title={titleModal}
            confirmationButton={"Si, aceptar."}
            closeButton={"No, cancelar."}

        />



    </>);
}
