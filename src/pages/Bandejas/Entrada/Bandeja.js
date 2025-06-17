import { Box, Grid, Select, MenuItem } from "@mui/material";
import RefreshButton from "../../../components/Button/RefreshButton";
import SearchInput from "../../../components/Search/SearchInput";
import { useContext, useEffect, useState } from "react";
import keycloakConf from "../../../api/keycloakConf";
import BandejaTable from "./Grid/BandejaTable";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog";
import { fetchEntradas } from "./BandejaService";
import Breadcrumbs from "../../../components/Breadcrumb/breadcrumbs";
import { fetchCatalogo } from "../../../shared/services/CatalogoListService";
import { fetchFiltros } from "../Asignado/BandejaAsignadosService";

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
            
            response.push({clave:'', etiqueta:"Todas"})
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
            {!isDigitalizacion && ( // Condición para mostrar los elementos
                <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center">
                        <RefreshButton onClick={loadBandejas} />
                    </Box>
                    <Box flexBasis="300px" ml={2}>
                        <SearchInput
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar..."
                            ariaLabel="Campo de búsqueda para bandeja de entrada"
                            tooltipTitle="Escriba para buscar"
                            onKeyDown={(e) => e.key === 'Enter' && loadBandejas()}
                        />
                    </Box>
                </Box>
            )}

            <Grid className="box-sombra">

                <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: { xs: 1, sm: 0 },
                    mb:1
                }}>
                    <Breadcrumbs istitulo="true" className="title2" />

                    <Select
                        value={tipoEntrada}
                        onChange={(e) => {
                             const nuevoValor = e.target.value;
                            setTipoEntrada(nuevoValor);
                            loadBandejas(nuevoValor);
                        }}
                        displayEmpty
                        inputProps={{ 'aria-label': 'Tipo de Bandeja' }}
                        sx={{ minWidth: { xs: '100%', sm: '150px' } }}
                    >
                        <MenuItem disabled value="">
                            <em>Seleccione alguna entrada a visualizar</em>
                        </MenuItem>
                        {tipoBandejaOptions.map((option) => (
                            <MenuItem key={option.clave} value={option.clave}>
                                {option.etiqueta}
                            </MenuItem>
                        ))}
                    </Select>
                </Box>
                
            <Box>
                {loading ? <p>Cargando ... </p> : (

                    <BandejaTable
                        bandejas={bandejas}
                        token={getToken()}
                        setIsDigitalizacion={setIsDigitalizacion}
                        loadBandejas={loadBandejas}
                        pageable={pageable}
                        page={page}
                        setPage={setPage}
                        rowsPerPage={rowsPerPage}
                        setRowsPerPage={setRowsPerPage}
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

export default Bandeja;
