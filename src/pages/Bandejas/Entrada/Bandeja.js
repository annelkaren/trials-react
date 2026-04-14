import { Box } from "@mui/material";
import { useState } from "react";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog";
import BandejaEntrada from "./Grid/BandejaEntrada";

const Bandeja = () => {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMessage, setDialogMessage] = useState('');
    const [isDigitalizacion, setIsDigitalizacion] = useState(false);

    const handleCloseDialog = () => setDialogOpen(false);
    // TODO: implementar lógica de eliminación y conectar setDialogOpen(true) desde BandejaEntrada
    const handleConfirmDelete = async () => {
        console.warn('handleConfirmDelete: no implementado — pendiente de desarrollo');
    };

    return (
        <>
            <Box>
                <BandejaEntrada setIsDigitalizacion={setIsDigitalizacion} />
            </Box>
            <ConfirmationDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onConfirm={handleConfirmDelete}
                message={dialogMessage}
            />

        </>
    )
};

export default Bandeja;
