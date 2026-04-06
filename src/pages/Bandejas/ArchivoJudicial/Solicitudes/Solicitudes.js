import { useEffect, useState, useContext } from 'react';
import KeycloakConf from '../../../../api/keycloakConf';
import { Box, Grid } from '@mui/material';
import RefreshButton from '../../../../components/Button/RefreshButton';
import Progress from '../../../../components/Progress/Progress';
import Breadcrumbs from '../../../../components/Breadcrumb/breadcrumbs';
import { cancelarSolicitud, devolverExpediente, getSolicitudes } from '../../../../shared/services/ArchivoJudicialService';
import SolicitudesTable from './SolicitudesTable';
import { useSnackbar } from 'hooks/SnackbarProvider/SnackbarProvider';

const ArchivoJudicialSolicitudes = () => {

    const [solicitudes, setSolicitudes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const { getToken } = useContext(KeycloakConf);
    const { showSnackbar } = useSnackbar();

    const loadSolicitudes = async () => {
        setLoading(true);
        const token = getToken();
        try {
            const data = await getSolicitudes(token, page, rowsPerPage, '', searchQuery);
            setSolicitudes(data.content);
            setPageable(data.page);
        } catch (error) {
            console.error('Error cargando registros:', error);
        } finally {
            setLoading(false);
        }
    };

    const onCancel = async (tipo, id) => {
        setLoading(true);
        const token = getToken();
        try {
            const data = await cancelarSolicitud(token, tipo, id);
            showSnackbar("La solicitud fue denegada exitosamente", 'success');
        } catch (error) {
            console.error('Error al actualizar el estatus:', error);
        } finally {
            setLoading(false);
        }
        loadSolicitudes();
    };

    const onDevolver = async (tipo, id) => {
        setLoading(true);
        const token = getToken();
        try {
            const data = await devolverExpediente(token, tipo, id);
            showSnackbar("La solicitud fue enviada exitosamente", 'success');
        } catch (error) {
            console.error('Error al actualizar el estatus:', error);
        } finally {
            setLoading(false);
        }
        loadSolicitudes();
    };

    useEffect(() => {
        loadSolicitudes();
    }, [getToken, page, rowsPerPage]);

    const handleRefresh = (item) => {
        setSearchQuery("");
        loadSolicitudes();
    };

    return (
        <div>
            <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
                <Box display="flex" alignItems="center">
                    &nbsp;
                    <RefreshButton onClick={handleRefresh} />
                </Box>
            </Box>
            <Grid className="box-sombra">
                <Breadcrumbs mode="title" className="title2" titleOverride={'Pendientes de envío (' + solicitudes.length + ')'} />
                <Box>
                    {loading ?
                        <Box
                            display="flex"
                            justifyContent="center"
                            alignItems="center"
                        >
                            <Progress />
                        </Box>
                        : (
                            <SolicitudesTable
                                solicitudes={solicitudes}
                                pageable={pageable}
                                page={page}
                                setPage={setPage}
                                rowsPerPage={rowsPerPage}
                                setRowsPerPage={setRowsPerPage}
                                onCancel={onCancel}
                                onDevolver={onDevolver}
                            />
                        )}
                </Box>
            </Grid>
        </div>
    );
};

export default ArchivoJudicialSolicitudes;
