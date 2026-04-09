import { Tooltip } from "@mui/material"
import { useCallback, useEffect, useMemo, useState } from "react";
import { cambioEstatusBandejaEnviados, digitalizarAcuseOficioOCP, fetchGetBandejaSalida, fetchGetMensajeros, obtenerAcuseDocumentoOCP, GRID_CONFIG } from "shared/services/BandejaEnviosService";

import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import useDebounce from "hooks/useDebounce";
import ConfirmationDialog from "components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";
import TableMovimientos from "components/Table/TableMovimientos";
import ApprovalIcon from "@mui/icons-material/Approval";
import { obtenerOficioCargado } from "shared/services/RegistroOficiosService";
import { downloadPdf, hasRole } from "shared/Util";
import SendIcon from '@mui/icons-material/Send';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DownloadIcon from '@mui/icons-material/Download';
import ModalCambioEstatusEnvios from "./Grid/ModalCambioEstatusEnvios";
import ModalDigitalizacionOCP from "./Grid/ModalDigitalizacionOCP";


const BandejaEnvios = () => {
    const [mensajeros, setMensajeros] = useState([]);
    const [bandejaEnvios, setBandejaEnvios] = useState([]);
    const [documentoId, setDocumentoId] = useState();
    const [modalCambioEstatus, setModalCambioEstatus] = useState(false);
    const [pageable, setPageable] = useState([]);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const { showSnackbar } = useSnackbar();
    const [estatusSeleccionado, setEstatusSeleccionado] = useState(null);
    const [estatusDisponibles, setEstatusDisponibles] = useState([]);
    const [modalCambioEstatusEnviosOpen, setModalCambioEstatusEnviosOpen] = useState(false);
    const [openModalDigitalizacion, setOpenModalDigitalizacion] = useState(false);
    const [mensajeroSeleccionado, setMensajeroSeleccionado] = useState(null);
    const [fileDigitalizacion, setFileDigitalizacion] = useState();

    //columnas table: 
    const [rows, setRows] = useState([]);
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [errorFetch, setErrorFetch] = useState("");
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);

    const [sortModel, setSortModel] = useState([{ field: "folio", sort: "asc" }]);
    const [filterModel, setFilterModel] = useState({ items: [] });
    const [q, setQ] = useState("");
    const debouncedQ = useDebounce(q, 500);

    const gridFilterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

    const estatusGenerales = [
        { id: 1, value: "ENVIADO", nombre: "Enviado a la OCP" },
        { id: 2, value: "RECIBIDO", nombre: "Recibido en la OCP" },
        { id: 3, value: "ENVIADO_DESTINO", nombre: "Enviado al destino" },
        { id: 4, value: "RECIBIDO_DESTINO", nombre: "Recibido en el destino" }
    ]



    const loadList = useCallback(async () => {
        setLoading(true);
        setErrorFetch("");

        try {
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
            const { rows: fetchedRows, total } = await fetchGetBandejaSalida({
                page,
                pageSize,
                sortModel,
                filters: {
                    key: debouncedQ || undefined,
                    ...serverFiltersFromGrid,
                }
            });

            setRows(fetchedRows);
            setRowCount(total);
        } catch (error) {
            console.error("Error cargando la lista:", error);
            setErrorFetch("No fue posible cargar sedes.");
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

    useEffect(() => {
        loadList();
    }, [loadList]);

    useEffect(() => {
        loadMensajeros();
    }, []);

    const handleRefresh = useCallback(() => {
        setPage(0);
        loadList();
    }, [loadList]);


    const loadMensajeros = async () => {
        const response = await fetchGetMensajeros();
        setMensajeros(response);
    }


    const handleShowOficio = async (item) => {

        try {
            let documento = await obtenerOficioCargado(item.documentoId);
            downloadPdf(documento);

        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

    const handleCambioEstatusOCP = (item) => {

        //Obtenemos el estatus del registro seleccionado y basado en eso filtramos solo los estatus posteriores para evitar que camie a un estatus inferior.  
        const estatusRegistro = estatusGenerales.find(estatus => estatus.nombre === item.estatusEnvio);

        const estatusDisponiblesPorRegistro = estatusGenerales.filter(estatus => estatus.id > estatusRegistro.id);
        setEstatusDisponibles(estatusDisponiblesPorRegistro)

        setModalCambioEstatusEnviosOpen(true);
        setDocumentoId(item.documentoId);
    };

    const handleConfirmCambioEstatus = (item) => {
        setModalCambioEstatus(true);
        setDocumentoId(item.documentoId);
    }

    const handleDescargarAcuseOficioOCP = async (documentoId) => {
        try {
            const response = await obtenerAcuseDocumentoOCP(documentoId);

            downloadPdf(response);
            showSnackbar("Se ha descargado el documento correctamente", "success");
        } catch (error) {
            showSnackbar("Ha ocurrido un error al descargar el documento", "error");
        }


    }

    const columns = useMemo(
        () => [
            { field: "folio", headerName: "Folio", flex: 1, minWidth: 180 },
            { field: "destino", headerName: "Destino", flex: 1, minWidth: 180 },
            { field: "origen", headerName: "Origen", flex: 1, minWidth: 180 },
            { field: "mensajero", headerName: "Mensajero", flex: 1, minWidth: 180 },
            {
                field: "estatus", headerName: "Estatus", flex: 1, minWidth: 180,
                renderCell: (params) => {
                    return (<>
                        {params.row.estatusEnvio ? params.row.estatusEnvio : params.row.estatusOficio}
                    </>)
                }
            },
            {
                field: "acciones", headerName: "Acciones", flex: 1, minWidth: 180,
                renderCell: (params) => (<>
                    <Tooltip title="Oficio cargado">
                        <ApprovalIcon
                            style={{ marginRight: '10px' }}
                            className="icon-color"
                            onClick={(event) => {
                                event.stopPropagation();
                                handleShowOficio(params.row);

                            }}
                        />
                    </Tooltip>

                    {
                        ((hasRole("OFICIAL_MAYOR_OFICIALIA") && (params.row.estatusEnvio !== "Recibido en el destino" && params.row.estatusEnvio !== "Digitalizado"))
                            || ((hasRole("OFICIAL_MAYOR_JUZGADO") || hasRole("AUXILIAR_OFICIAL_MAYOR_JUZGADO")) && params.row.estatusEnvio === ""))
                        && (
                            <Tooltip title="Cambiar estatus">
                                <SendIcon
                                    className="icon-color"
                                    onClick={() => {
                                        hasRole("OFICIAL_MAYOR_OFICIALIA") ? handleCambioEstatusOCP(params.row) : handleConfirmCambioEstatus(params.row);
                                    }
                                    }
                                />
                            </Tooltip>
                        )}

                    {params.row.estatusEnvio === "Recibido en el destino" && hasRole("OFICIAL_MAYOR_OFICIALIA")
                        && (
                            <Tooltip title="Digitalización">
                                <PictureAsPdfIcon
                                    className="icon-color"
                                    onClick={() => { setOpenModalDigitalizacion(true); setDocumentoId(params.row.documentoId); }}
                                />
                            </Tooltip>
                        )}

                    {params.row.estatusEnvio === "Digitalizado" && (
                        <Tooltip title="Descargar acuse">
                            <DownloadIcon
                                className="icon-color"
                                onClick={() => { handleDescargarAcuseOficioOCP(params.row.documentoId) }}
                            />
                        </Tooltip>
                    )}


                </>)
            },
        ],
        []
    );

    const handleCambioEstatusJuzgados = async () => {
        const data = {
            oficiosIds: [documentoId],
            estadoEnvio: 'ENVIADO',
            mensajero: null
        }

        try {
            const response = await cambioEstatusBandejaEnviados(data);
            if (response.estatus === 200) {
                showSnackbar("Se ha cambiado el estatus correctamente", "success");
                loadList();
            } else {
                showSnackbar("Ha ocurrido un error al actualizar el estatus", "error");
            }
        } catch (error) {
            console.log("Ha ocurrido un error al cambiar el estatus");
            showSnackbar("Ha ocurrido un error al actualizar el estatus", "error");
        }
    }

    const handleConfirmCambioEstatusOCP = async () => {
        const data = {
            oficiosIds: [documentoId],
            estadoEnvio: estatusSeleccionado,
            mensajero: mensajeroSeleccionado ? mensajeroSeleccionado : null
        }

        try {
            const response = await cambioEstatusBandejaEnviados(data);

            if (response.estatus === 200) {
                showSnackbar("Se ha cambiado el estatus correctamente", "success");
                loadList();
            } else {
                showSnackbar("Ha ocurrido un error al actualizar el estatus", "error");
            }
        } catch (error) {
            console.log("Ha ocurrido un error al cambiar el estatus");
            showSnackbar("Ha ocurrido un error al actualizar el estatus", "error");
        }
    }

    const handleDigitalizarOficioOCP = async (file) => {
        const formData = new FormData();
        formData.append("documentoId", documentoId);
        formData.append("file", file);

        try {
            const response = await digitalizarAcuseOficioOCP(formData);
            if (response.estatus === 200) {
                showSnackbar("Se ha digitalizado el acuse correctamente", "success");
                loadList();

            } else {
                showSnackbar("Ha ocurrido un error al digitalizar el documento.", "error")
            }
        } catch (error) {
            showSnackbar("Ha ocurrido un error al digitalizar el documento.", "error")
        }



    }


    return <>

        <TableMovimientos
            titleTable="Bandeja de envios"
            onRefresh={handleRefresh}
            q={q}
            setQ={setQ}
            rows={rows}

            rowCount={rowCount}
            loading={loading}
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
            getRowId={(row) => row.id}
            typeCursor="pointer"
        />

        <ConfirmationDialog
            open={modalCambioEstatus}
            onClose={() => setModalCambioEstatus(false)}
            onConfirm={handleCambioEstatusJuzgados}
            title={"Enviar oficio a la OCP"}
            message={"¿ Esta usted seguro de enviar este oficio a la OCP ?"}
            btnLeft={"Cancelar"}
            btnRight={"Aceptar"}

        />

        <ModalCambioEstatusEnvios
            open={modalCambioEstatusEnviosOpen}
            onClose={() => {
                setModalCambioEstatusEnviosOpen(false);
                setEstatusSeleccionado(null);
            }}
            onConfirm={handleConfirmCambioEstatusOCP}
            mensajeros={mensajeros}
            estatusDisponibles={estatusDisponibles}
            estatusSeleccionado={estatusSeleccionado}
            setEstatusSeleccionado={setEstatusSeleccionado}
            mensajeroSeleccionado={mensajeroSeleccionado}
            setMensajeroSeleccionado={setMensajeroSeleccionado}
        />

        <ModalDigitalizacionOCP
            open={openModalDigitalizacion}
            onClose={() => {
                setOpenModalDigitalizacion(false);
            }}
            onConfirm={(file) => { handleDigitalizarOficioOCP(file); }}
            setFileDigitalizacion={setFileDigitalizacion}
        />
    </>
}

export default BandejaEnvios;
