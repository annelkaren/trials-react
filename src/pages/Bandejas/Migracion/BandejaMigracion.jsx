import { useMemo, useState } from "react";
import { fetchBandejaMigracion, migrarDocumentosExpediente, turnarExpedienteMigrado, GRID_CONFIG } from "shared/services/BandejaMigracionService";

import { Tooltip } from "@mui/material";
import SendIcon from '@mui/icons-material/Send';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import ModalTurnadoMigracion from "../../../components/Modal/ModalTurnadoMigracion";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import ImportExportIcon from '@mui/icons-material/ImportExport';
import ConfirmationModal from "../../../components/Modal/ConfirmationModal";
import TableMovimientos from "components/Table/TableMovimientos";
import { WrappedCell } from "shared/Util";
import useServerDataGrid from "hooks/useServerDataGrid";
import useDebounce from "../../../hooks/useDebounce";

export default function BandejaMigracion() {
    const { showSnackbar } = useSnackbar();

    // filtros de barra
    const [estado] = useState('');
    const [juzgadoId] = useState('');
    const [expediente, setExpediente] = useState('');
    const debouncedExpediente = useDebounce(expediente, 500);

    //Modal
    const [openModal, setOpenModal] = useState(false);
    const [expedientesSelected, setExpedientesSelected] = useState([]);
    const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
    const [accionPendiente, setAccionPendiente] = useState({ fn: () => { } });
    const [messageDialog, setMessageDialog] = useState('');
    const [titleModal, setTitleModal] = useState('');

    const filterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

    const extraFilters = useMemo(() => ({
        estado: estado || undefined,
        juzgadoId: juzgadoId ? Number(juzgadoId) : undefined,
        expediente: debouncedExpediente || undefined,
    }), [estado, juzgadoId, debouncedExpediente]);

    const {
        rows, rowCount, loading, errorFetch,
        page, setPage, pageSize, setPageSize,
        sortModel, setSortModel,
        filterModel, setFilterModel,
        q, setQ,
        handleRefresh,
    } = useServerDataGrid(fetchBandejaMigracion, {
        filterMapping,
        initialSort: [{ field: 'idMigracion', sort: 'desc' }],
        initialPageSize: 5,
        extraFilters,
    });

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
                                        setAccionPendiente({ fn: async () => await handleMigrarExpediente(params.row) });
                                    }}
                                />
                            </Tooltip>
                        )}

                        {params.row.estadoMigracion === "Expediente no migrado" && (

                            <Tooltip title="Eliminar">
                                <HighlightOffIcon
                                    style={{ marginRight: '10px', color: 'error.main' }}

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

    // TODO: implementar eliminación — requiere servicio eliminarMigracion en BandejaMigracionService
    const handleEliminar = (data) => {
        console.warn('handleEliminar: no implementado — pendiente de desarrollo', data);
    };

    const handleMigrarExpediente = async (data) => {
        const payload = { migracionId: data.idMigracion }

        try {
            const request = await migrarDocumentosExpediente(payload);
            if (request.status === 200 || request.status === 201) {
                showSnackbar(request.data.message);
                handleRefresh();
            }

        } catch (error) {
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
                handleRefresh();
                setOpenModal(false);
            }
        } catch (error) {
            const errorResponse = error.response.data[0].message ? error.response.data[0].message : "Ha ocurrido un error";
            showSnackbar(errorResponse, "error");
        }

    }


    return (<>

        <TableMovimientos
            titleTable={"Bandeja de migración"}
            rows={rows}
            columns={columns}
            rowCount={rowCount}
            loading={loading}
            errorFetch={errorFetch}
            getRowId={(row) => row.id}
            page={page}
            setPage={setPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            sortModel={sortModel}
            setSortModel={setSortModel}
            filterModel={filterModel}
            setFilterModel={setFilterModel}
            q={q}
            setQ={setQ}
            onRefresh={handleRefresh}
        />


        <ModalTurnadoMigracion
            openModal={openModal}
            onClose={() => { setOpenModal(false); }}
            expedientes={expedientesSelected}
            onSubmit={(data) => { turnarExpediente(data) }}

        />

        <ConfirmationModal
            open={openConfirmationModal}
            onClose={() => { setOpenConfirmationModal(false); }}
            onConfirm={accionPendiente.fn}
            message={messageDialog}
            title={titleModal}
            confirmationButton={"Si, aceptar."}
            closeButton={"No, cancelar."}

        />



    </>);
}
