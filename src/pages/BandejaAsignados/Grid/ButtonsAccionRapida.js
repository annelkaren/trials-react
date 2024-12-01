import {
  Tooltip
} from "@mui/material";

import DevolverIcon from '@mui/icons-material/Replay';
import SendIcon from '@mui/icons-material/Send';
import PublishIcon from '@mui/icons-material/Publish';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import NotificationsIcon from '@mui/icons-material/Notifications';
import DriveFolderUploadIcon from '@mui/icons-material/DriveFolderUpload';
import ObservacionesIcon from '@mui/icons-material/Feedback';

const ButtonsAccionRapida = ({
    item,
    handleSingleTurnar,
    handleOpenModal,
    handleCloseModal
}) => {

    const devolverExpediente = (id) => {
        console.log(id);
    };

    const publicarAcuerdo = (id) =>{
        console.log(id);
    };

    const adjuntarPromocion = (id) => {
        console.log(id);
    };

    const verNotificaciones = (id) => {
        console.log(id);
    };

    const handleAdjuntarPieza = (item) =>{
        const data = {carpetaId: item.carpetaId,
            expediente: item.expediente,
            documentos: [{id: item.id, expediente: item.expediente},]};
        handleOpenModal(data, "pieza");
    };

    return (
        <>
            {item.estatus === "Turnado" &&
            <Tooltip title="Devolver">
                <DevolverIcon
                    className="icon-color"
                    onClick={(e) => {
                        e.stopPropagation();
                        devolverExpediente(item.id);
                    }}
                />
                </Tooltip>
            }
            {item.estatus !== "Turnado" &&
                <Tooltip title={item.observaciones}>
                <ObservacionesIcon
                    className="icon-color"
                    onClick={() =>
                    null 
                    }
                />
                </Tooltip>
            }
            {item.estatus !== "TURNADO" && item.tipoEntrada !== "PROMOCIÖN" &&

                <Tooltip title="Publicar">
                <PublishIcon
                    className="icon-color"
                    onClick={(e) =>{
                        e.stopPropagation();
                        publicarAcuerdo(item.id);
                    }}
                />
                </Tooltip>
            }

            {item.estatus !== "TURNADO" && item.tipoEntrada === "PROMOCIÓN" && 
                <Tooltip title="Adjuntar"> 
                <AttachFileIcon
                className="icon-color"
                onClick={(e) =>{
                    e.stopPropagation();
                    adjuntarPromocion(item.id);
                }}
                />
                </Tooltip>
            }
            
            {item.estatus !== "TURNADO" && item.tipoEntrada !== "PROMOCIÓN" &&
                <Tooltip title="Notificaciones"> 
                <NotificationsIcon
                className="icon-color"
                onClick={(e) =>{
                    e.stopPropagation();
                    verNotificaciones(item.id);
                }}
                />
                </Tooltip>
            }
            
            {item.estatus !== "TURNADO" && item.tipoEntrada !== "PROMOCIÓN" &&  
                <Tooltip title="Turnar">
                <SendIcon
                className="icon-color"
                onClick={(e) => {
                    e.stopPropagation();
                    handleSingleTurnar(item.id)
                }}
                />
                </Tooltip>
            }
            
            {item.estatus !== "TURNADO" && item.tipoEntrada === "PROMOCIÓN" &&
                <Tooltip title="Crear Pieza">
                <DriveFolderUploadIcon
                className="icon-color"
                onClick={(e) =>{
                    e.stopPropagation();
                    handleAdjuntarPieza(item);
                }}
                />
                </Tooltip>
            }
        </>
    );
};

export default ButtonsAccionRapida;