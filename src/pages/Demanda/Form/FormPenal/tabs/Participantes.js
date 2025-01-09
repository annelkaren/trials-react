import { Accordion, AccordionDetails, AccordionSummary, Box, IconButton, Tooltip, Typography } from "@mui/material";
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useState } from "react";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ModalCreacionParticipantesPenal from "../../../../../components/Modal/ModalCreacionParticipantesPenal";

export default function Participantes({formData, onChangeInput}) {
    const [openModal, setOpenModal] = useState(false);
    console.log(formData);
    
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

        {formData.map((participante, index) => (

            <Accordion key={`accordion-header-${participante.tipo}-${index}`}>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header">

                    <Typography variant="body1">{participante.nombre}</Typography>
                </AccordionSummary>

                <AccordionDetails>

                  
                </AccordionDetails>
            </Accordion>
        ))}

        <ModalCreacionParticipantesPenal
            open={openModal}
            onClose={() => { setOpenModal(false) }}
        />
    </>)
}