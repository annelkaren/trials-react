import { Box, IconButton, Tooltip } from "@mui/material";
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useState } from "react";
import ModalCreacionParticipantesPenal from "../../../../../components/Modal/ModalCreacionParticipantesPenal";

export default function Participantes(formData, onChangeInput) {
    const [openModal, setOpenModal] = useState(false);

    const handleNewParticipante = () => {
        setOpenModal(true);
    }

    return (<>
        <Box display="flex" alignItems="center" justifyContent="space-between">
            <Tooltip title="Agregar participante">
                <IconButton className="icon-color" onClick={handleNewParticipante} >
                    <PersonAddIcon />
                </IconButton>
            </Tooltip>
        </Box>

        <ModalCreacionParticipantesPenal 
            open={openModal}
            onClose={ () => { setOpenModal(false) } }
        />
    </>)
}