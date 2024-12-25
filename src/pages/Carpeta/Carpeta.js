import React, { useEffect, useState, useContext } from 'react';
import { Box, Grid } from "@mui/material";
import CarpetaTable from "./Grid/CarpetaTable";
import KeycloakConf from '../../api/keycloakConf';
import ConfirmationDialog from "../../components/Alert/ConfirmationDialog";
import ToastAlertDelete from "../../components/Alert/ToastAlertDelete/ToastAlertDelete";
import RefreshButton from "../../components/Button/RefreshButton";
import SearchInput from "../../components/Search/SearchInput";
import { findAllHistorialRegistroOficialias } from './CarpetaService';
import Breadcrumbs from '../../components/Breadcrumb/breadcrumbs';

const Carpeta = () => {
  const [carpetaData, setCarpetaData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const { getToken } = useContext(KeycloakConf);
  const [pageable, setPageable] = useState({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [isDigitalizacion, setIsDigitalizacion] = useState(false);

  useEffect(() => {
    loadCarpetaData();
   
  }, [page, rowsPerPage, searchQuery]);

  const loadCarpetaData = async () => {
    setLoading(true);
    const token = getToken();
    try {
      const data = await findAllHistorialRegistroOficialias(token, page, rowsPerPage, searchQuery);
      setCarpetaData(data.content || []);
      setPageable(data.page || {});
    } catch (error) {
      console.error('Error al cargar datos de la carpeta:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value); 
  };

  const handleRefresh = () => {
    setSearchQuery(''); 
    setPage(0);
    loadCarpetaData(); 
  };

  return (
    <>
    <Grid className="box-sombra">
      {!isDigitalizacion && (
        <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center">
            <Grid sx={{marginRight:1}}>
            <Breadcrumbs istitulo="true" className="title2"/>
            </Grid>
            <RefreshButton onClick={handleRefresh} />
          </Box>
          <Box flexBasis="300px" ml={2}>
            <SearchInput
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Buscar..."
              ariaLabel="Campo de búsqueda para carpeta"
              tooltipTitle="Escriba para buscar"
            />
          </Box>
        </Box>
      )}

      <Box>
        {loading ? <p>Cargando...</p> : (
          <CarpetaTable
            data={carpetaData}
            token={getToken()}
            setIsDigitalizacion={setIsDigitalizacion}
            loadCarpetaData={loadCarpetaData}
            pageable={pageable}
            page={page}
            setPage={setPage}
            rowsPerPage={rowsPerPage}
            setRowsPerPage={setRowsPerPage}
          />
        )}
      </Box>

      <ConfirmationDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        message={dialogMessage}
      />

      <ToastAlertDelete
        open={toastOpen}
        onClose={() => setToastOpen(false)}
        message={toastMessage}
        type={toastType}
      />
      </Grid>
    </>
  );
};

export default Carpeta;
