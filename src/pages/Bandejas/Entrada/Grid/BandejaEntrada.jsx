import { Stack, Tooltip, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import SalidaIcon from "@mui/icons-material/Upload";
import PrintIcon from "@mui/icons-material/Print";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import FindInPageIcon from "@mui/icons-material/FindInPage";
import ApprovalIcon from "@mui/icons-material/Approval";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import Digitalizacion from "../AccionesRapidas/Digitalizacion/Digitalizacion";
import { useCallback, useMemo, useState } from "react";
import { autorizarRedigitalizacion, fetchEntradasConFiltros, getDocumento, GRID_CONFIG } from "@/shared/services/BandejaService";

import { getCaratula, getSello, salidaDocumento } from "@/shared/services/DemandaService";
import { downloadPdf, hasPermission, hasRole } from "@/shared/Util";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import TableMovimientos from "@/components/Table/TableMovimientos";
import ConfirmationModal from "@/components/Modal/ConfirmationModal";
import { DEFAULT_DATE_FILTER_OPERATORS } from "@/shared/utils/gridDateFilterUtils";
import useServerDataGrid from "@/hooks/useServerDataGrid";

const BandejaEntrada = ({ setIsDigitalizacion }) => {
    const { showSnackbar } = useSnackbar();
    const [selectedDigitalizacion, setSelectedDigitalizacion] = useState(null);
    const [modalRedigitalizacion, setModalRedigitalizacion] = useState(false);
    const [documentoRedigitalizar, setDocumentoRedigitalizar] = useState(null);
    const navigate = useNavigate();

    const filterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

    const {
        rows, rowCount, loading, errorFetch,
        paginationModel, onPaginationModelChange,
        sortModel, setSortModel,
        filterModel, setFilterModel,
        q, setQ,
        loadList,
        handleRefresh,
    } = useServerDataGrid(fetchEntradasConFiltros, {
        filterMapping,
        initialSort: [{ field: "fechaRegistro", sort: "desc" }],
    });

    const handleDigitalizacion = useCallback((documento) => {
        setSelectedDigitalizacion(documento);
        setIsDigitalizacion(true);
    }, [setIsDigitalizacion]);

    const handleEditDemanda = useCallback((documentoId, tipoEntrada) => {
        const editarDemandaDocumento = "/api/workflow/demanda/edit";
        const editarExhorto = "/api/workflow/exhorto/edit";
        const editarPromocion = "/api/bandeja/entrada/correccion/promocion";

        const editarRegistros = {
            DEMANDA: () => navigate(editarDemandaDocumento, { state: { documentoId } }),
            EXHORTO: () => navigate(editarExhorto, { state: { documentoId } }),
            PROMOCION: () => navigate(editarPromocion, { state: { documentoId } }),
        };

        const editHandler = editarRegistros[tipoEntrada];
        if (!editHandler) {
            showSnackbar(`No existe ruta de correccion para el tipo de entrada: ${tipoEntrada || "N/A"}.`, "warning");
            return;
        }

        editHandler();
    }, [navigate, showSnackbar]);

    const handleDownloadDocumento = useCallback(async (item) => {
        try {
            const documento = await getDocumento(item.documentoId);
            downloadPdf(documento, "documento.pdf");
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    }, [showSnackbar]);

    const handleDownloadSello = useCallback(async (item) => {
        try {
            const sello = await getSello(item.documentoId);
            downloadPdf(sello, "sello.pdf");
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    }, [showSnackbar]);

    const handleDownloadCaratula = useCallback(async (item) => {
        try {
            const caratula = await getCaratula(item.documentoId);
            downloadPdf(caratula, "caratula.pdf");
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    }, [showSnackbar]);

    const handleSalida = useCallback(async (item) => {
        try {
            await salidaDocumento(item.documentoId, 1);
            showSnackbar(`Estatus del expediente "${item.expediente}" actualizado con éxito`, "success");
            loadList();
        } catch (error) {
            console.error("Error al cambiar status:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    }, [loadList, showSnackbar]);

    const handleRedigitalizacion = async () => {
        if (!documentoRedigitalizar?.documentoId) {
            showSnackbar("No se encontro el documento para redigitalizar.", "error");
            setModalRedigitalizacion(false);
            return;
        }

        try {
            await autorizarRedigitalizacion(documentoRedigitalizar.documentoId);
            showSnackbar("Redigitalizacion autorizada con exito.", "success");
            await loadList();
        } catch (error) {
            console.error("Error al autorizar redigitalizacion:", error);
            showSnackbar("No se pudo autorizar la redigitalizacion.", "error");
        } finally {
            setModalRedigitalizacion(false);
            setDocumentoRedigitalizar(null);
        }
    };

    const baseColumns = useMemo(() => ([
        { field: "folio", headerName: "Folio", minWidth: 90, flex: 0.6, filterable: true },
        { field: "expediente", headerName: "Expediente", minWidth: 150, flex: 1, filterable: true },
        { field: "materia", headerName: "Materia", minWidth: 140, flex: 1, filterable: true },
        { field: "tipoEntrada", headerName: "Tipo de entrada", minWidth: 160, flex: 1, filterable: true },
        {
            field: "organoJurisdiccional",
            headerName: "Organo jurisdiccional",
            minWidth: 220,
            flex: 1.4,
            filterable: true,
        },
        {
            field: "fechaRegistro",
            headerName: "Fecha y hora",
            minWidth: 170,
            flex: 1,
            type: "dateTime",
            filterable: true,
            filterOperators: DEFAULT_DATE_FILTER_OPERATORS,
            valueGetter: (value) => value ? new Date(value) : null,
            renderCell: (params) => <>{new Date(params.row.fechaRegistro).toLocaleString()}</>,
        },
    ]), []);

    const accionesColumn = useMemo(() => ({
        field: "acciones",
        headerName: "Acciones",
        sortable: false,
        filterable: false,
        minWidth: 160,
        flex: 1,
        renderCell: (params) => (
            <Stack direction="row" alignItems="center" spacing={0} sx={{ height: '100%', width: '100%' }}>
                {hasRole("DIGITALIZADOR,OFICIAL_MAYOR_OFICIALIA") && (
                    <Tooltip title="Digitalización">
                        {(!params.row.hasFile || params.row.estatus === "DEVUELTO_A_OFICIALIA") && (
                            <PictureAsPdfIcon
                                style={{ marginRight: "10px", cursor: "pointer" }}
                                className="icon-color"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    handleDigitalizacion(params.row);
                                }}
                            />
                        )}
                    </Tooltip>
                )}

                {params.row.estatus !== "DEVUELTO_A_OFICIALIA" && (
                    <Tooltip title="Vista previa">
                        <span>
                            {params.row.hasFile && (
                                <FindInPageIcon
                                    style={{ marginRight: "10px", cursor: "pointer" }}
                                    className="icon-color"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        handleDownloadDocumento(params.row);
                                    }}
                                />
                            )}
                        </span>
                    </Tooltip>
                )}

                {params.row.estatus === "DEVUELTO_A_OFICIALIA" && (
                    <Tooltip
                        title={(
                            <>
                                <Typography color="inherit">{params.row.tipoEntrada + " por corregir"}</Typography>
                                {params.row.motivoDevolucion}
                            </>
                        )}
                    >
                        <PriorityHighIcon
                            style={{ marginRight: "10px", cursor: "pointer" }}
                            className="icon-color"
                            onClick={(event) => { event.stopPropagation(); }}
                        />
                    </Tooltip>
                )}

                <Tooltip title="Impresión de sello">
                    <ApprovalIcon
                        style={{ marginRight: "10px", cursor: "pointer" }}
                        className="icon-color"
                        onClick={(event) => {
                            event.stopPropagation();
                            handleDownloadSello(params.row);
                        }}
                    />
                </Tooltip>

                <Tooltip title="Impresión de carátula">
                    <span>
                        <PrintIcon
                            style={{ marginRight: "10px", cursor: "pointer" }}
                            className="icon-color"
                            onClick={(event) => {
                                event.stopPropagation();
                                handleDownloadCaratula(params.row);
                            }}
                        />
                    </span>
                </Tooltip>

                {params.row.estatus !== "DEVUELTO_A_OFICIALIA" && (
                    <Tooltip title="Salida">
                        <span>
                            {params.row.selloEstatus === "VALIDO" && params.row.hasFile && (
                                <SalidaIcon
                                    style={{ marginRight: "10px", cursor: "pointer" }}
                                    className="icon-color"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        handleSalida(params.row);
                                    }}
                                />
                            )}
                        </span>
                    </Tooltip>
                )}

                {hasPermission("workflow-editar-demandas", "PATCH") && (
                    <Tooltip title="Corrección">
                        <EditNoteIcon
                            style={{ marginRight: "10px", cursor: "pointer" }}
                            className="icon-color"
                            onClick={(event) => {
                                event.stopPropagation();
                                handleEditDemanda(params.row.documentoId, params.row.tipoEntrada);
                            }}
                        />
                    </Tooltip>
                )}

                {hasRole("OFICIAL_MAYOR_OFICIALIA") && params.row.hasFile && params.row.estatus !== "DEVUELTO_A_OFICIALIA" && (
                    <Tooltip title="Autorizar redigitalización">
                        <AssignmentTurnedInIcon
                            style={{ marginRight: "10px", cursor: "pointer" }}
                            className="icon-color"
                            onClick={(event) => {
                                event.stopPropagation();
                                setModalRedigitalizacion(true);
                                setDocumentoRedigitalizar(params.row);
                            }}
                        />
                    </Tooltip>
                )}
            </Stack>
        ),
    }), [handleDigitalizacion, handleEditDemanda, handleDownloadDocumento, handleDownloadSello, handleDownloadCaratula, handleSalida]);

    const columns = useMemo(() => [...baseColumns, accionesColumn], [baseColumns, accionesColumn]);

    return (
        <>
            {!selectedDigitalizacion ? (
                <TableMovimientos
                    titleTable="Bandeja de entrada"
                    onRefresh={handleRefresh}
                    q={q}
                    setQ={setQ}
                    rows={rows}
                    rowCount={rowCount}
                    loading={loading}
                    getRowId={(row) => row.movimientoId}
                    paginationModel={paginationModel}
                    onPaginationModelChange={onPaginationModelChange}
                    sortModel={sortModel}
                    setSortModel={setSortModel}
                    filterModel={filterModel}
                    setFilterModel={setFilterModel}
                    errorFetch={errorFetch}
                    columns={columns}
                />
            ) : (
                <Digitalizacion
                    registro={selectedDigitalizacion}
                    onClose={() => {
                        loadList();
                        setSelectedDigitalizacion(null);
                        setIsDigitalizacion(false);
                    }}
                />
            )}

            <ConfirmationModal
                open={modalRedigitalizacion}
                onClose={() => setModalRedigitalizacion(false)}
                onConfirm={() => handleRedigitalizacion()}
                message="¿Esta seguro de autorizar la redigitalización?"
                title="Autorización de redigitalización"
                confirmationButton="Autorizar"
                closeButton="Cerrar"
            />
        </>
    );
};

export default BandejaEntrada;
