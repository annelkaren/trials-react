import { Box } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import keycloakConf from "../../../api/keycloakConf";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog";
import { fetchEntradas } from "./BandejaService";
import { fetchFiltros } from "../Asignado/BandejaAsignadosService";
import BandejaEntrada from "./Grid/BandejaEntrada";

const Bandeja = () => {
    const [bandejas, setData] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const { getToken } = useContext(keycloakConf);
    const [loading, setLoading] = useState(true);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMessage, setDialogMessage] = useState('');
    const [isDigitalizacion, setIsDigitalizacion] = useState(false);
    const [tipoEntrada, setTipoEntrada] = useState('');
    const [tipoBandejaOptions, setTipoBandejaOptions] = useState([]);

    useEffect(() => {
        loadBandejas();
    }, [getToken, page, rowsPerPage]);

    useEffect(() => {
        loadTipoEntradas();
    }, []);

    const loadBandejas = async (tipoEntradaOverride = tipoEntrada) => {
        setLoading(true);
        const token = getToken();
        try {

            const bandejaData = await fetchEntradas(token, page, rowsPerPage, '', searchQuery, tipoEntradaOverride);
            setData(bandejaData.content);
            setPageable(bandejaData.page)
        } catch (error) {
            console.error('Error cargando registros:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadTipoEntradas = async () => {
        setLoading();
        const token = getToken();
        try {
            let response = await fetchFiltros(token, 'ENTRADA');
            console.log(response);

            response.push({ clave: '', etiqueta: "Todas" })
            setTipoBandejaOptions(response);
        } catch (error) {
            console.log(error);

        }
    }

    const handleCloseDialog = () => setDialogOpen(false);

    const handleConfirmDelete = async () => {
        const token = getToken();
    };

    return (
        <>

            <Box>
                {loading ? <p>Cargando ... </p> : (

                    <BandejaEntrada
                        token={getToken()}
                        setIsDigitalizacion={setIsDigitalizacion}
                        loadBandejas={loadBandejas}
                    />
                )}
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
