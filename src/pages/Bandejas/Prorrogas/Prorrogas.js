import React, { useCallback, useContext, useEffect, useState } from 'react';
import Breadcrumbs from '../../../components/Breadcrumb/breadcrumbs';
import { Box, Grid, IconButton, Paper, styled, Tooltip } from '@mui/material';
import RefreshButton from '../../../components/Button/RefreshButton';
import PaginationGeneric from '../../../components/Pagination/PaginationGeneric';
import ProrrogasTable from './ProrrogasTable';
import keycloakConf from '../../../api/keycloakConf';
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import EditIcon from '@mui/icons-material/Edit';
import ProrrogaValidacionMasivaModal from './ProrrogaValidacionMasivaModal';
import { fetchProrrogasAll } from './ProrrogasService';
import SearchInput from '../../../components/Search/SearchInput';
import DownloadDoneIcon from '@mui/icons-material/DownloadDone';
const Prorrogas = () => {

    const [searchQuery, setSearchQuery] = useState("");
    const { getToken } = useContext(keycloakConf);
    const [loading, setLoading] = useState(true);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [selectedItems, setSelectedItems] = useState([]);
    const [openValidacionMasiva, setOpenValidacionMasiva] = useState(false);
    const { showSnackbar } = useSnackbar();
    const [pageSize, setPageSize] = useState(10); // Tamaño de la página
    const [sortModel, setSortModel] = useState([]); // Modelo de ordenación
    const [filterModel, setFilterModel] = useState({ items: [] }); // Modelo de filtrado
  
    const [data, setData] = useState([]);
    const StyledButton = styled(IconButton)(({ theme }) => ({
        backgroundColor: '#8c92bc', // Color de fondo del botón
        color: 'white', // Color del ícono
        borderRadius: '50%', // Hace que sea circular
        '&:hover': {
            backgroundColor: '#afb3d0', // Color al pasar el mouse
        },
    }));

    useEffect(() => {
        fetchData();
    }, [page, pageSize, sortModel, filterModel])


    const fetchData = async () => {
        setLoading(true);
        try {

            const token = getToken();
            const result = await fetchProrrogasAll(token, page, rowsPerPage, '', searchQuery);
            setData(result.content);
            setPageable(result.page);

        } catch (error) {
            console.error("Error al cargar los datos:", error);
        } finally {
            setLoading(false);
        }
    }

    const handleRefresh = () => {
        setSearchQuery("");
        setPage(0);
        fetchData();
    }


    const handleGetInformationLocalStorage = () => {
        const dataFromStorage = localStorage.getItem("bandejaProrrogas");
        const parsed = dataFromStorage ? JSON.parse(dataFromStorage) : [];

        if (!parsed.length) {
            showSnackbar("No hay elementos seleccionados", "error");
            return;
        }

        setSelectedItems(parsed);
        setOpenValidacionMasiva(true);
    }


    return (
        <div>

            <Box sx={{ width: '100%' }}>

                <Grid className="box-sombra">
                    <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center">
                            <Grid sx={{ marginRight: 1 }}>
                                <Breadcrumbs istitulo="true" className="title2" />
                            </Grid>
                            <Box display="flex" alignItems="center" sx={{ marginLeft: 1 }}>
                                <RefreshButton onClick={handleRefresh} />
                            </Box>

                            <Box display="flex" alignItems="center" sx={{ ml: 1 }}>
                                <StyledButton onClick={handleGetInformationLocalStorage}>
                                    <DownloadDoneIcon />
                                </StyledButton>

                            </Box>
                        </Box>
                        <Box flexBasis="300px" ml={2}>
                           <SearchInput
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar..."
                        tooltipTitle="Escriba para buscar"
                        onKeyDown={(e) => e.key === 'Enter' && fetchData()  }
                    />
                        </Box>
                    </Box>

                    <ProrrogasTable
                        data={data}
                        pageable={pageable}
                        page={page}
                        setPage={setPage}
                        rowsPerPage={rowsPerPage}
                        setRowsPerPage={setRowsPerPage}
                        handleRefresh={handleRefresh}
                        loading={loading}
                        setSearchQuery={setSearchQuery}
                    />
                </Grid>


                <ProrrogaValidacionMasivaModal
                    open={openValidacionMasiva}
                    onClose={() => { 
                        setOpenValidacionMasiva(false); 
                        localStorage.removeItem("bandejaProrrogas");
                        handleRefresh();
                     }}
                    items={selectedItems}
                />



            </Box>
        </div>
    );
};

export default Prorrogas;
