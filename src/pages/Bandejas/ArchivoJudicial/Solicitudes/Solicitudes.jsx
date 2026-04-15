import { useCallback, useEffect, useState } from 'react';
import { Box, Grid } from '@mui/material';
import RefreshButton from '../../../../components/Button/RefreshButton';
import Progress from '../../../../components/Progress/Progress';
import Breadcrumbs from '../../../../components/Breadcrumb/breadcrumbs';
import { cancelarSolicitud, devolverExpediente, getSolicitudes } from '../../../../shared/services/ArchivoJudicialService';
import SolicitudesTable from './SolicitudesTable';
import { useSnackbar } from 'hooks/SnackbarProvider/SnackbarProvider';

const ArchivoJudicialSolicitudes = () => {
    const [solicitudes, setSolicitudes] = useState([]);
    const [q, setQ] = useState('');
    const [loading, setLoading] = useState(true);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);
    const { showSnackbar } = useSnackbar();

    const loadList = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getSolicitudes(page, pageSize, '', q);
            setSolicitudes(data.content);
            setPageable(data.page);
        } catch (error) {
            console.error('Error cargando registros:', error);
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, q]);

    const onCancel = async (tipo, id) => {
        try {
            await cancelarSolicitud(tipo, id);
            showSnackbar("La solicitud fue denegada exitosamente", 'success');
            await loadList();
        } catch (error) {
            console.error('Error al actualizar el estatus:', error);
        }
    };

    const onDevolver = async (tipo, id) => {
        try {
            await devolverExpediente(tipo, id);
            showSnackbar("La solicitud fue enviada exitosamente", 'success');
            await loadList();
        } catch (error) {
            console.error('Error al actualizar el estatus:', error);
        }
    };

    useEffect(() => {
        loadList();
    }, [loadList]);

    const handleRefresh = () => {
        setQ("");
        loadList();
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
                <Breadcrumbs mode="title" className="title2" titleOverride={`Pendientes de envío (${solicitudes.length})`} />
                <Box>
                    {loading ? (
                        <Box display="flex" justifyContent="center" alignItems="center">
                            <Progress />
                        </Box>
                    ) : (
                        <SolicitudesTable
                            solicitudes={solicitudes}
                            pageable={pageable}
                            page={page}
                            setPage={setPage}
                            rowsPerPage={pageSize}
                            setRowsPerPage={setPageSize}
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
