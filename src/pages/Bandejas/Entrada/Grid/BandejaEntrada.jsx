import { Stack, Tooltip, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import SalidaIcon from "@mui/icons-material/Upload";
import PrintIcon from "@mui/icons-material/Print";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import FindInPageIcon from "@mui/icons-material/FindInPage";
import ApprovalIcon from "@mui/icons-material/Approval";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';

//Modulos acciones rapidas
import Digitalizacion from "../AccionesRapidas/Digitalizacion/Digitalizacion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { autorizarRedigitalizacion, fetchEntradasConFiltros, getDocumento } from "shared/services/BandejaService";
import { getCaratula, getSello, salidaDocumento } from "../../../../shared/services/DemandaService";
import { downloadPdf, hasPermission, hasRole } from "shared/Util";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";
import useDebounce from "../../../../hooks/useDebounce";
import TableMovimientos from "../../../../components/Table/TableMovimientos";
import ConfirmationModal from "components/Modal/ConfirmationModal";
import { buildDateRangeFromGridItem, DEFAULT_DATE_FILTER_OPERATORS } from "shared/utils/gridDateFilterUtils";

const BandejaEntrada = ({ setIsDigitalizacion }) => {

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
    //States para cambiar a acciones rapidas.
    const [selectedDigitalizacion, setSelectedDigitalizacion] = useState(null);

    //modal redigitalización:
    const [modalRedigitalizacion, setModalRedigitalizacion] = useState(false);
    const [documentoRedigitalizar, setDocumentoRedigitalizar] = useState(null);
    const navigate = useNavigate();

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
                    Object.assign(parsed, buildDateRangeFromGridItem(it));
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

            const { rows: r, total } = await fetchEntradasConFiltros({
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
    }, [page, pageSize, sortModel, filterModel, debouncedQ]);

    useEffect(() => { loadData(); }, [loadData]);

    //Metodos para renderizar componentes de acciones rapidas:
    const handleDigitalizacion = (documento) => {
        setSelectedDigitalizacion(documento); // Al hacer clic, actualiza el registro seleccionado
        setIsDigitalizacion(true);
    };

    const handleEditDemanda = (documentoId, tipoEntrada) => {

        const editarDemandaDocumento = '/api/workflow/demanda/edit';
        const editarExhorto = '/api/workflow/exhorto/edit';
        const editarPromocion = '/api/bandeja/entrada/correccion/promocion';

        const editarRegistros = {
            DEMANDA: () => navigate(editarDemandaDocumento, { state: { documentoId } }),
            EXHORTO: () => navigate(editarExhorto, { state: { documentoId } }),
            PROMOCION: () => navigate(editarPromocion, { state: { documentoId } }),
        };

        // Ejecuta la función correspondiente
        const editHandler = editarRegistros[tipoEntrada];
        if (!editHandler) {
            showSnackbar(`No existe ruta de correccion para el tipo de entrada: ${tipoEntrada || "N/A"}.`, "warning");
            return;
        }
        editHandler();
    }

    //Metodo para descargar el documento
    const handleDownloadDocumento = async (item) => {
        try {
            const documento = await getDocumento(item.documentoId);
            downloadPdf(documento, 'documento.pdf');
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    //Metodo para descargar sello
    const handleDownloadSello = async (item) => {
        try {
            const sello = await getSello(item.documentoId);
            downloadPdf(sello, 'sello.pdf');
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    //Metodo para descargar caratula
    const handleDownloadCaratula = async (item) => {
        try {
            const caratula = await getCaratula(item.documentoId);
            downloadPdf(caratula, "caratula.pdf");
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    const handleSalida = async (item) => {
        try {
            await salidaDocumento(item.documentoId, 1);
            showSnackbar(`Estatus del expediente "${item.expediente}" actualizado con éxito`, "success");
            loadData();
        } catch (error) {
            console.error("Error al cambiar status:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };


    const handleRedigitalizacion = async () => {
        if (!documentoRedigitalizar?.documentoId) {
            showSnackbar("No se encontro el documento para redigitalizar.", "error");
            setModalRedigitalizacion(false);
            return;
        }

        try {
            await autorizarRedigitalizacion(documentoRedigitalizar.documentoId);
            showSnackbar("Redigitalizacion autorizada con exito.", "success");
            setIsDigitalizacion(false);
            await loadData();
        } catch (error) {
            console.error("Error al autorizar redigitalizacion:", error);
            showSnackbar("No se pudo autorizar la redigitalizacion.", "error");
        } finally {
            setModalRedigitalizacion(false);
            setDocumentoRedigitalizar(null);
        }
    };

    const onRefresh = () => loadData();

    const columns = useMemo(() => ([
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
            renderCell: (params) => <>{new Date(params.row.fechaRegistro).toLocaleString()}</>,
        },
    ]), []);

    const actionColumn = useMemo(() => ({
        field: "acciones",
        headerName: "Acciones",
        sortable: false,
        filterable: false,
        minWidth: 160, flex: 1,
        renderCell: (params) => (
            <Stack direction="row">
                {/* Digitalización */}
                {hasRole("DIGITALIZADOR,OFICIAL_MAYOR_OFICIALIA") && (
                    <Tooltip title="Digitalización">
                        {(!params.row.hasFile || params.row.estatus === "DEVUELTO_A_OFICIALIA") && (
                            <PictureAsPdfIcon
                                style={{ marginRight: '10px', cursor: 'pointer' }}
                                className="icon-color"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    handleDigitalizacion(params.row);
                                }}
                            />
                        )}
                    </Tooltip>
                )}

                {/* Vista previa */}
                {params.row.estatus !== "DEVUELTO_A_OFICIALIA" && (
                    <Tooltip title="Vista previa">
                        <span>
                            {params.row.hasFile && (
                                <FindInPageIcon
                                    style={{ marginRight: '10px', cursor: 'pointer' }}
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

                {/* Devolución */}
                {params.row.estatus === "DEVUELTO_A_OFICIALIA" && (
                    <Tooltip title={
                        <>
                            <Typography color="inherit">{params.row.tipoEntrada + ' por corregir'}</Typography>
                            {params.row.motivoDevolucion}
                        </>
                    }>
                        <PriorityHighIcon
                            style={{ marginRight: '10px', cursor: 'pointer' }}
                            className="icon-color"
                            onClick={(event) => { event.stopPropagation(); }}
                        />
                    </Tooltip>
                )}

                {/* Sello */}
                <Tooltip title="Impresión de sello">
                    <ApprovalIcon
                        style={{ marginRight: '10px', cursor: 'pointer' }}
                        className="icon-color"
                        onClick={(event) => {
                            event.stopPropagation();
                            handleDownloadSello(params.row);
                        }}
                    />
                </Tooltip>

                {/* Carátula */}
                <Tooltip title="Impresión de carátula">
                    <span>
                        <PrintIcon
                            style={{ marginRight: '10px', cursor: 'pointer' }}
                            className="icon-color"
                            onClick={(event) => {
                                event.stopPropagation();
                                handleDownloadCaratula(params.row);
                            }}
                        />
                    </span>
                </Tooltip>

                {/* Salida */}
                {params.row.estatus !== "DEVUELTO_A_OFICIALIA" && (
                    <Tooltip title="Salida">
                        <span>
                            {params.row.selloEstatus === "VALIDO" && params.row.hasFile && (
                                <SalidaIcon
                                    style={{ marginRight: '10px', cursor: 'pointer' }}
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

                {/* Corrección */}
                {hasPermission("workflow-editar-demandas", "PATCH") && (
                    <Tooltip title="Corrección">
                        <EditNoteIcon
                            style={{ marginRight: '10px', cursor: 'pointer' }}
                            className="icon-color"
                            onClick={(event) => {
                                event.stopPropagation();
                                handleEditDemanda(params.row.documentoId, params.row.tipoEntrada);
                            }}
                        />
                    </Tooltip>
                )}

                { /*  AUTORIZAR RE DIGITALIZACIÓN */}
                {hasRole("OFICIAL_MAYOR_OFICIALIA") && params.row.hasFile && params.row.estatus !== "DEVUELTO_A_OFICIALIA" && (
                    <Tooltip title="Autorizar redigitalización">
                        <AssignmentTurnedInIcon
                            style={{ marginRight: '10px', cursor: 'pointer' }}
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
    }));

    return (<>
        {!selectedDigitalizacion ? (
            <TableMovimientos
                titleTable={"Bandeja de entrada"}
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
                columns={columns}
                useLegacyBaseColumns={false}
                actionColumn={actionColumn}
            />

        ) : (
            < Digitalizacion
                registro={selectedDigitalizacion}
                onClose={() => {
                    loadData();
                    setSelectedDigitalizacion(null);
                    setIsDigitalizacion(false);
                }}
            />
        )}

        <ConfirmationModal
            open={modalRedigitalizacion}
            onClose={() => setModalRedigitalizacion(false)}
            onConfirm={() => handleRedigitalizacion()}
            message={"¿Esta seguro de autorizar la redigitalización?"}
            title={"Autorización de redigitalización"}
            confirmationButton={"Autorizar"}
            closeButton={"Cerrar"}
        />

    </>);
};

export default BandejaEntrada;
