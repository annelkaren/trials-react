import { useEffect, useState, useContext } from 'react';
import KeycloakConf from '../../../../api/keycloakConf';
import { Box, Grid } from '@mui/material';
import RefreshButton from '../../../../components/Button/RefreshButton';
import Progress from '../../../../components/Progress/Progress';
import Breadcrumbs from '../../../../components/Breadcrumb/breadcrumbs';
import { getSolicitudes } from '../../../../shared/services/ArchivoJudicialService';
import SolicitudesTable from './SolicitudesTable';

const ArchivoJudicialSolicitudes = () => {

    const [solicitudes, setSolicitudes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const { getToken } = useContext(KeycloakConf);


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
                <Breadcrumbs istitulo="true" className="title2" label={'Pendientes de envío (' + solicitudes.length + ')'} />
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
                            />
                        )}
                </Box>
            </Grid>
        </div>
    );
};

export default ArchivoJudicialSolicitudes;
