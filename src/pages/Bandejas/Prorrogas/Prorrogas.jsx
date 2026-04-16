import React, { useEffect, useState } from 'react';
import Breadcrumbs from '@/components/Breadcrumb/breadcrumbs';
import { Box, Grid2, IconButton, styled } from '@mui/material';
import RefreshButton from '@/components/Button/RefreshButton';

import ProrrogasTable from './ProrrogasTable';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import ProrrogaValidacionMasivaModal from './ProrrogaValidacionMasivaModal';
import { fetchProrrogasAll, fetchValidarProrroga } from "@/shared/services/ProrrogasService";
import SearchInput from '@/components/Search/SearchInput';
import DownloadDoneIcon from '@mui/icons-material/DownloadDone';
const Prorrogas = () => {

    const [searchQuery, setSearchQuery] = useState("");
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
        backgroundColor: theme.palette.primary.main, // Color de fondo del botón
        color: 'white', // Color del ícono
        borderRadius: '50%', // Hace que sea circular
        '&:hover': {
            backgroundColor: theme.palette.primary.light, // Color al pasar el mouse
        },
    }));

    useEffect(() => {
        fetchData();
    }, [page, rowsPerPage])


    const fetchData = async () => {
        setLoading(true);
        try {
            const result = await fetchProrrogasAll(page, rowsPerPage, '', searchQuery);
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


    const handleValidarMasivo = async (payload) => {
        try {
            const response = await fetchValidarProrroga(payload);
            if (response.status === 200) showSnackbar(response.message);
        } catch (error) {
            if (error.response?.data?.code) {
                showSnackbar(error.response.data.message, "error");
            } else {
                showSnackbar("Error al guardar", "error");
            }
        }
    };

    const handleGetInformationLocalStorage = () => {
        let parsed = [];
        try {
            const dataFromStorage = localStorage.getItem("bandejaProrrogas");
            parsed = dataFromStorage ? JSON.parse(dataFromStorage) : [];
        } catch {
            showSnackbar("No se pudo leer la selección guardada", "error");
            return;
        }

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

                <Grid2 className="box-sombra">
                    <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center">
                            <Grid2 sx={{ marginRight: 1 }}>
                                <Breadcrumbs mode="title" className="title2" />
                            </Grid2>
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
                                onKeyDown={(e) => e.key === 'Enter' && fetchData()}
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
                </Grid2>


                <ProrrogaValidacionMasivaModal
                    open={openValidacionMasiva}
                    onClose={() => {
                        setOpenValidacionMasiva(false);
                        localStorage.removeItem("bandejaProrrogas");
                        handleRefresh();
                    }}
                    items={selectedItems}
                    onSave={handleValidarMasivo}
                />



            </Box>
        </div>
    );
};

export default Prorrogas;
