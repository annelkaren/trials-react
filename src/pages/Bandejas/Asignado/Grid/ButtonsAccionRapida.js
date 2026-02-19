import { Tooltip } from "@mui/material";

import DevolverIcon from '@mui/icons-material/Replay';
import SendIcon from '@mui/icons-material/Send';
import DriveFolderUploadIcon from '@mui/icons-material/DriveFolderUpload';
import DoNotDisturbAltIcon from '@mui/icons-material/DoNotDisturbAlt';
import { useState } from "react";
import ReturnTurnadoModal from "../../../../components/Modal/ReturnTurnadoModal";
import FeedbackOutlinedIcon from '@mui/icons-material/FeedbackOutlined';
import AccessTimeFilledIcon from '@mui/icons-material/AccessTimeFilled';
import ModalProrrogaAtencion from "../../../../components/Modal/ModalProrrogaAtencion";
import { fetchSolicitarProrroga } from "../../../../shared/services/BandejaAsignadosService";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";
import ApprovalIcon from "@mui/icons-material/Approval";
import PrintIcon from "@mui/icons-material/Print";
import { downloadPdf, hasRole } from "shared/Util";
import { getCaratula, getSello, getSelloFromCarpetaId } from "shared/services/DemandaService";

const ButtonsAccionRapida = ({
    item,
    handleSingleTurnar,
    handleOpenModal,
    setMessageDialogPieza,
    setTitleDialogConfirm,
    setButtonCancelLabel,
    setButtonOkLabel,
    handleRefresh,
    isCarpetaAsignadaPromocion,
    personaJuzgadoSelected
}) => {

    const [selectedExpediente, setSelectedExpediente] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalOpenProrroga, setIsModalOpenProrroga] = useState(false);
    const [correspondenciaProrroga, setCorrespondenciaProrroga] = useState(null);
    const { showSnackbar } = useSnackbar();

    const devolverExpediente = (id, expediente) => {
        setSelectedExpediente({ expediente, documentoId: id });
        setIsModalOpen(true);
    };

    const handleCloseModalInterno = () => {
        setIsModalOpen(false);
        setSelectedExpediente(null);
    };

    const handleSave = (data) => handleCloseModalInterno();

    const handleAdjuntarPieza = (item) => {
        const data = {
            carpetaId: item.carpetaId,
            expediente: item.expediente,
            tipo: item.tipoEntrada,
            carpetaAsignada: isCarpetaAsignadaPromocion(item.carpetaId),
            promocionId: item.id,
            documentos: [{ id: item.id, expediente: item.expediente },]
        };
        handleOpenModal(data, "pieza");
    };

    const handleAcoplarPieza = (item, accion) => {
        const data = {
            piezaId: item.carpetaId,
            estatus: accion === "CANCELAR" ? "CANCELADO" : accion === "INTEGRAR" ? "INTEGRADO" : ""
        }

        if (accion === "CANCELAR") {
            setMessageDialogPieza(`Se cancelará la pieza ${item.expediente} de manera permanente`);
            setTitleDialogConfirm("¿Cancelar pieza?");
            setButtonOkLabel("Si, cancelar");
            setButtonCancelLabel("No, salir");
        }

        if (accion === "INTEGRAR") {
            setTitleDialogConfirm("¿Integrar pieza?");
            setMessageDialogPieza(`Se integrará la pieza ${item.expediente} al expediente principal`);
            setButtonOkLabel("Si, integrar");
            setButtonCancelLabel("No, cancelar");
        }

        handleOpenModal(data, "confirm");

    };

    const handleGetObservaciones = (item) => item.textoNotificacion;

    const handleSubmit = async (data) => {

        let dataSend = {
            movimientoId: data.expediente.movimientoId,
            motivoProrroga: data.motivoProrroga,
            fechaProrroga: data.fechaProrroga
        }

        try {

            const response = await fetchSolicitarProrroga(dataSend);
            if (response.status === 200) {
                setIsModalOpenProrroga(false);
                handleRefresh();
                showSnackbar(response.message);
            }
        } catch (error) {
            let response = error.response.data;

            showSnackbar(response.message, "error", "Error");

        }
    }

    const handleDownloadSello = async (item) => {
        try {
           
            const sello = await getSelloFromCarpetaId(item.carpetaId, item.tipoEntrada);
            downloadPdf(sello, 'sello.pdf');
        } catch (error) {
            console.error("Error al generar el documento:", error);
            showSnackbar("¡Algo salió mal!", "error");
        }
    };

        const handleDownloadCaratula = async (item) => {
            try {
                console.log(item);
                
                return;
                const caratula = await getCaratula(item.documentoId);
                downloadPdf(caratula, "caratula.pdf");
            } catch (error) {
                console.error("Error al generar el documento:", error);
                showSnackbar("¡Algo salió mal!", "error");
            }
        };

    return (
        <>
            <div
                onClick={(e) => { e.stopPropagation(); }}

            >
                {item.estatus === "Turnado" && personaJuzgadoSelected === "" &&
                    <Tooltip title="Cancelar turnado">
                        <DevolverIcon
                            style={{ marginRight: '10px' }}
                            className="icon-color"
                            onClick={(e) => {
                                e.stopPropagation();
                                devolverExpediente(item.carpetaId, item.expediente);
                            }}
                        />
                    </Tooltip>
                }

                {item.estatus !== "Turnado" && item.tipoEntrada !== 'Pieza' &&
                    <Tooltip title={handleGetObservaciones(item)}>
                        <FeedbackOutlinedIcon
                            style={{ marginRight: '10px', color: item.colorNotificacion }}

                            onClick={(e) => {
                                e.stopPropagation();
                            }}
                        />
                    </Tooltip>
                }

                {/*
            {item.estatus !== "Turnado" && item.tipoEntrada !== "Promocion" &&

                <Tooltip title="Publicar">
                    <PublishIcon
                      style={{ marginRight: '10px' }}
                        className="icon-color"
                        onClick={(e) => {
                            e.stopPropagation();
                            publicarAcuerdo(item.id);
                        }}
                    />
                </Tooltip>
            }
            */}
                {/*
            {item.estatus !== "Turnado" && item.tipoEntrada !== "Promocion" &&
                <Tooltip title="Notificaciones">
                    <NotificationsIcon
                      style={{ marginRight: '10px' }}
                        className="icon-color"
                        onClick={(e) => {
                            e.stopPropagation();
                            verNotificaciones(item.id);
                        }}
                    />
                </Tooltip>
            }
            */}
                {item.estatus !== "Turnado" && item.tipoEntrada !== "Promocion" && personaJuzgadoSelected === "" &&
                    <Tooltip title="Turnar">
                        <SendIcon
                            style={{ marginRight: '10px' }}
                            className="icon-color"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleSingleTurnar(item.carpetaId)
                            }}
                        />
                    </Tooltip>
                }

                {item.estatus !== "Turnado" && item.tipoEntrada === "Promocion" && personaJuzgadoSelected === "" &&
                    <Tooltip title="Adjuntar">
                        <DriveFolderUploadIcon
                            style={{ marginRight: '10px' }}
                            className="icon-color"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleAdjuntarPieza(item);
                            }}
                        />
                    </Tooltip>
                }

                {item.tipoEntrada === "Pieza" && personaJuzgadoSelected === "" &&
                    <Tooltip title="Integrar pieza">
                        <DriveFolderUploadIcon

                            className="icon-color"
                            style={{ transform: 'rotate(180deg)', marginRight: '10px' }}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleAcoplarPieza(item, "INTEGRAR");
                            }}
                        />
                    </Tooltip>
                }
                {item.tipoEntrada === "Pieza" && personaJuzgadoSelected === "" &&
                    <Tooltip title="Cancelar pieza">
                        <DoNotDisturbAltIcon
                            style={{ marginRight: '10px' }}
                            className="icon-color"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleAcoplarPieza(item, "CANCELAR");
                            }}
                        />
                    </Tooltip>
                }

                {item.concepto.toLowerCase().includes("sentencia") && item.turnadoVencido && item.estadoProrroga !== "AUTORIZADA" && personaJuzgadoSelected === "" &&
                    <Tooltip title="Solicitar prórroga">

                        <AccessTimeFilledIcon
                            style={{ marginRight: '10px', color: 'red' }}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (item.estadoProrroga === "SOLICITADA") {
                                    showSnackbar("Ya ha mandado solicitud de prorroga.", "error")
                                    return;
                                }
                                setCorrespondenciaProrroga(item);
                                setIsModalOpenProrroga(true);
                            }}
                        />

                    </Tooltip>

                }

                {hasRole("OFICIAL_MAYOR_JUZGADO") && (<>

                    <Tooltip title="Impresión de sello">
                        <ApprovalIcon
                            style={{ marginRight: '10px', cursor: 'pointer' }}
                            className="icon-color"
                            onClick={(event) => {
                                event.stopPropagation();
                                handleDownloadSello(item);
                            }}
                        />
                    </Tooltip>


                    <Tooltip title="Impresión de carátula">
                        <span>
                            <PrintIcon
                                style={{ marginRight: '10px', cursor: 'pointer' }}
                                className="icon-color"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    handleDownloadCaratula(item);
                                }}
                            />
                        </span>
                    </Tooltip>

                </>)}

                <ReturnTurnadoModal
                    isOpen={isModalOpen}
                    handleClose={handleCloseModalInterno}
                    expediente={selectedExpediente}
                    handleSave={handleSave}
                    handleRefresh={handleRefresh}
                />

                <ModalProrrogaAtencion
                    isOpen={isModalOpenProrroga}
                    handleClose={() => setIsModalOpenProrroga(false)}
                    expediente={correspondenciaProrroga}
                    handleSave={(data) => { handleSubmit(data) }}
                />
            </div>
        </>
    );
};

export default ButtonsAccionRapida;