import { useCallback, useEffect, useMemo, useState } from "react";
import useDebounce from "../../../hooks/useDebounce";
import { fetchBandejaMigracion, migrarDocumentosExpediente, turnarExpedienteMigrado } from "shared/services/BandejaMigracionService";

import { Paper, Tooltip } from "@mui/material";
import SendIcon from '@mui/icons-material/Send';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import ModalTurnadoMigracion from "../../../components/Modal/ModalTurnadoMigracion";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import ImportExportIcon from '@mui/icons-material/ImportExport';
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import TableMovimientos from "components/Table/TableMovimientos";
import { WrappedCell } from "shared/Util";

export default function BandejaMigracion() {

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
    const debouncedExpediente = useDebounce(expediente, 500);
    const debouncedQ = useDebounce(q, 500);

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
                                        setHandleAccion(() => async () => await handleMigrarExpediente(params.row));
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
            const request = await migrarDocumentosExpediente(payload);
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

            const response = await turnarExpedienteMigrado(data);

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
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel);

            const { rows: r, total } = await fetchBandejaMigracion({
                page,           // v5
                pageSize,       // v5
                sortModel,
                filters: {
                    estado: estado || undefined,
                    juzgadoId: juzgadoId ? Number(juzgadoId) : undefined,
                    expediente: debouncedExpediente || undefined,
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
    }, [page, pageSize, sortModel, filterModel, estado, juzgadoId, debouncedExpediente, debouncedQ]);

    useEffect(() => { loadData(); }, [loadData]);


    return (<>
        <Paper elevation={2} sx={{ p: 2 }}>
            <TableMovimientos
                titleTable={"Bandeja de migración"}
                rows={rows}
                columns={columns}
                rowCount={rowCount}
                loading={loading}
                disableRowSelectionOnClick
                getRowId={(row) => row.id}
                page={page}
                setPage={setPage}
                pageSize={pageSize}
                setPageSize={setPageSize}
                sortModel={sortModel}
                setSortModel={setSortModel}
                filterModel={filterModel}
                setFilterModel={setFilterModel}
                setQ={setQ}
                onRefresh={onRefresh}


            />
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
