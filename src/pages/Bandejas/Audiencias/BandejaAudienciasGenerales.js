import { Box, Grid } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchAudienciasGenerales, removeAudiencia } from "shared/services/AudienciasService";
import BandejaAudienciaTable from "./BandejaAudienciaTable";
import RefreshButton from "../../../components/Button/RefreshButton";
import ButtonAdd from '../../../components/Button/ButtonAdd';
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
const BandejaAudienciasGenerales = () => {
    const navigate = useNavigate();
    const [bandejas, setData] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMessage, setDialogMessage] = useState('');

    useEffect(() => {
        loadBandejaAudiencia();
    }, [page, rowsPerPage]);

    const loadBandejaAudiencia = async () => {
        setLoading(true);
        try {
            const bandejaAudienciaData = await fetchAudienciasGenerales(page, rowsPerPage, '', searchQuery);
            setData(bandejaAudienciaData.content);
            setPageable(bandejaAudienciaData.page);
        } catch (error) {
            console.error('Error cargando registros:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        setSearchQuery('');
        setPage(0);
        loadBandejaAudiencia();
    };
    const handleDelete = (id) => {
        setDialogMessage(`La audiencia se eliminará de forma permanente`);
        setItemToDelete(id);
        setDialogOpen(true);
    };



    const handleConfirmDelete = async () => {
        try {
            await removeAudiencia(itemToDelete);
            await loadBandejaAudiencia();
        } catch (error) {
            console.error('Error eliminando registro:', error);
        }

        setDialogOpen(false);
    };

    const handleCloseDialog = () => setDialogOpen(false);
    const handleCrearAudiencia = () => navigate("/api/bandeja/audiencias/crearAudiencias");

    return (
        <>

            <Grid className="box-sombra">
                <Box mb={2} display="flex" alignItems="center">
                    <Box display="flex" alignItems="center" sx={{ mr: 1 }}>
                        <Grid sx={{ marginRight: 1 }}>
                            <Breadcrumbs istitulo="true" className="title2" />
                        </Grid>
                        <ButtonAdd onClick={handleCrearAudiencia} />
                    </Box>
                    <Box display="flex" alignItems="center">
                        <RefreshButton onClick={handleRefresh} />
                    </Box>
                </Box>

                <Box>
                    {loading ? <p>Cargando ... </p> : (

                        <BandejaAudienciaTable
                            bandejas={bandejas}
                            onDelete={handleDelete}
                            loadBandejaAudiencia={loadBandejaAudiencia}
                            pageable={pageable}
                            page={page}
                            setPage={setPage}
                            rowsPerPage={rowsPerPage}
                            setRowsPerPage={setRowsPerPage}
                            handleRefresh={handleRefresh}
                            isTab={false}
                            isConsulta={false}
                        />

                    )}
                </Box>
            </Grid>
            <ConfirmationDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onConfirm={handleConfirmDelete}
                message={dialogMessage}
            />
        </>
    )
};

export default BandejaAudienciasGenerales;
