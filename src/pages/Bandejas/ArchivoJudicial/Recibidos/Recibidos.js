import { useEffect, useState, useContext } from 'react';
import KeycloakConf from '../../../../api/keycloakConf';
import { Box, Grid } from '@mui/material';
import RefreshButton from '../../../../components/Button/RefreshButton';
import Progress from '../../../../components/Progress/Progress';
import Breadcrumbs from '../../../../components/Breadcrumb/breadcrumbs';
import { getRecibidos } from '../../../../shared/services/ArchivoJudicialService';
import RecibidosTable from './RecibidosTable';

const ArchivoJudicialRecibidos = () => {

    const [recibidos, setRecibidos] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const { getToken } = useContext(KeycloakConf);


    const loadRecibidos = async () => {
        setLoading(true);
        const token = getToken();
        try {
            const data = await getRecibidos(token, page, rowsPerPage, '', searchQuery);
            setRecibidos(data.content);
            setPageable(data.page);
        } catch (error) {
            console.error('Error cargando registros:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRecibidos();
    }, [getToken, page, rowsPerPage]);

    const handleRefresh = (item) => {
        setSearchQuery("");
        loadRecibidos();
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
                <Breadcrumbs mode="title" className="title2" titleOverride="Expedientes en el Archivo Judicial" />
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
                            <RecibidosTable
                                recibidos={recibidos}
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

export default ArchivoJudicialRecibidos;
