import { Tooltip } from "@mui/material"
import { useCallback, useEffect, useMemo, useState } from "react";
import { cambioEstatusBandejaEnviados, digitalizarAcuseOficioOCP, fetchGetBandejaSalida, fetchGetMensajeros, obtenerAcuseDocumentoOCP, GRID_CONFIG } from "@/shared/services/BandejaEnviosService";
import { useSnackbar } from "@/hooks/SnackbarProvider/SnackbarProvider";
import ConfirmationDialog from "@/components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import TableMovimientos from "@/components/Table/TableMovimientos";
import ApprovalIcon from "@mui/icons-material/Approval";
import { obtenerOficioCargado } from "@/shared/services/RegistroOficiosService";
import { downloadPdf, hasRole } from "@/shared/Util";
import SendIcon from '@mui/icons-material/Send';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DownloadIcon from '@mui/icons-material/Download';
import ModalCambioEstatusEnvios from "./Grid/ModalCambioEstatusEnvios";
import ModalDigitalizacionOCP from "./Grid/ModalDigitalizacionOCP";
import useServerDataGrid from "@/hooks/useServerDataGrid";

const ESTATUS_GENERALES = [
    { id: 1, value: "ENVIADO", nombre: "Enviado a la OCP" },
    { id: 2, value: "RECIBIDO", nombre: "Recibido en la OCP" },
    { id: 3, value: "ENVIADO_DESTINO", nombre: "Enviado al destino" },
    { id: 4, value: "RECIBIDO_DESTINO", nombre: "Recibido en el destino" }
];


const BandejaEnvios = () => {
    const [mensajeros, setMensajeros] = useState([]);
    const [documentoId, setDocumentoId] = useState();
    const [modalCambioEstatus, setModalCambioEstatus] = useState(false);
    const { showSnackbar } = useSnackbar();
    const [estatusSeleccionado, setEstatusSeleccionado] = useState(null);
    const [estatusDisponibles, setEstatusDisponibles] = useState([]);
    const [modalCambioEstatusEnviosOpen, setModalCambioEstatusEnviosOpen] = useState(false);
    const [openModalDigitalizacion, setOpenModalDigitalizacion] = useState(false);
    const [mensajeroSeleccionado, setMensajeroSeleccionado] = useState(null);
    const [fileDigitalizacion, setFileDigitalizacion] = useState();

    const filterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

    const {
        rows, rowCount, loading, errorFetch,
        page, setPage, pageSize, setPageSize,
        sortModel, setSortModel,
        filterModel, setFilterModel,
        q, setQ,
        loadList,
        handleRefresh,
    } = useServerDataGrid(fetchGetBandejaSalida, {
        filterMapping,
        initialSort: [{ field: "folio", sort: "asc" }],
    });

    const loadMensajeros = async () => {
        const response = await fetchGetMensajeros();
        setMensajeros(response);
    };

    useEffect(() => {
        loadMensajeros();
    }, []);


    const handleShowOficio = useCallback(async (item) => {
        try {
            let documento = await obtenerOficioCargado(item.documentoId);
            downloadPdf(documento);
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    }, [showSnackbar]);

    const handleCambioEstatusOCP = useCallback((item) => {
        // Filtramos solo los estatus posteriores al actual para evitar retroceder estatus.
        const estatusRegistro = ESTATUS_GENERALES.find(estatus => estatus.nombre === item.estatusEnvio);
        const estatusDisponiblesPorRegistro = ESTATUS_GENERALES.filter(estatus => estatus.id > estatusRegistro.id);
        setEstatusDisponibles(estatusDisponiblesPorRegistro);
        setModalCambioEstatusEnviosOpen(true);
        setDocumentoId(item.documentoId);
    }, []);

    const handleConfirmCambioEstatus = useCallback((item) => {
        setModalCambioEstatus(true);
        setDocumentoId(item.documentoId);
    }, []);

    const handleDescargarAcuseOficioOCP = useCallback(async (documentoId) => {
        try {
            const response = await obtenerAcuseDocumentoOCP(documentoId);
            downloadPdf(response);
            showSnackbar("Se ha descargado el documento correctamente", "success");
        } catch (error) {
            showSnackbar("Ha ocurrido un error al descargar el documento", "error");
        }
    }, [showSnackbar]);

    const isOficialMayorOficialia = hasRole("OFICIAL_MAYOR_OFICIALIA");
    const isOficialMayorJuzgado = hasRole("OFICIAL_MAYOR_JUZGADO") || hasRole("AUXILIAR_OFICIAL_MAYOR_JUZGADO");

    const columns = useMemo(
        () => [
            { field: "folio", headerName: "Folio", flex: 1, minWidth: 180 },
            { field: "destino", headerName: "Destino", flex: 1, minWidth: 180 },
            { field: "origen", headerName: "Origen", flex: 1, minWidth: 180 },
            { field: "mensajero", headerName: "Mensajero", flex: 1, minWidth: 180 },
            {
                field: "estatus", headerName: "Estatus", flex: 1, minWidth: 180,
                renderCell: (params) => (
                    <>{params.row.estatusEnvio || params.row.estatusOficio || 'Sin estatus'}</>
                )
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

                    {((isOficialMayorOficialia && (params.row.estatusEnvio !== "Recibido en el destino" && params.row.estatusEnvio !== "Digitalizado"))
                        || (isOficialMayorJuzgado && params.row.estatusEnvio === ""))
                        && (
                            <Tooltip title="Cambiar estatus">
                                <SendIcon
                                    className="icon-color"
                                    onClick={() => {
                                        isOficialMayorOficialia ? handleCambioEstatusOCP(params.row) : handleConfirmCambioEstatus(params.row);
                                    }}
                                />
                            </Tooltip>
                        )}

                    {params.row.estatusEnvio === "Recibido en el destino" && isOficialMayorOficialia && (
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
        [handleShowOficio, handleCambioEstatusOCP, handleConfirmCambioEstatus, handleDescargarAcuseOficioOCP,
            isOficialMayorOficialia, isOficialMayorJuzgado]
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
