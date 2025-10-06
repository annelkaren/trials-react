import { Box } from "@mui/material";
import { useContext, useState } from "react";
import keycloakConf from "../../../api/keycloakConf";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog";
import BandejaEntrada from "./Grid/BandejaEntrada";

const Bandeja = () => {
    const { getToken } = useContext(keycloakConf);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMessage, setDialogMessage] = useState('');
    const [isDigitalizacion, setIsDigitalizacion] = useState(false);

    const handleCloseDialog = () => setDialogOpen(false);

    const handleConfirmDelete = async () => {
        const token = getToken();
    };

    return (
        <>

            <Box>
                <BandejaEntrada
                    token={getToken()}
                    setIsDigitalizacion={setIsDigitalizacion}
                />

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
