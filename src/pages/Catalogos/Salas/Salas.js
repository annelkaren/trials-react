import  { useEffect, useState } from 'react';
import SalaTable from './CRUD/SalaTable';
import { fetchSalas, deleteSalas } from 'shared/services/SalasService';

import { Box, Grid } from '@mui/material';
import ConfirmationDialog from '../../../components/Alert/ConfirmationDialog';
import ButtonAdd from '../../../components/Button/ButtonAdd';
import RefreshButton from '../../../components/Button/RefreshButton';
import { Link, useNavigate } from 'react-router-dom';
import SearchInput from '../../../components/Search/SearchInput';
import Breadcrumbs from '../../../components/Breadcrumb/breadcrumbs';
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';

const Salas = () => {
  const [salas, setSalas] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState('');
  const [itemToDelete, setItemToDelete] = useState(null);
  const { showSnackbar } = useSnackbar();

  const navigate = useNavigate();
  const loadSalas = async (key = searchQuery) => {
    setLoading(true);

    try {
      const salasData = await fetchSalas(page, rowsPerPage, '', key);
      setSalas(salasData.content);
      setPageable(salasData.page)
    } catch (error) {
      console.error('Error cargando salas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalas();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage]);

  const handleDelete = (id) => {
    setDialogMessage(`El registro seleccionado será permanentemente eliminado del sistema.`);
    setItemToDelete(id);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    
    try {
      await deleteSalas(itemToDelete);
      setSalas(salas.filter(sala => sala.id !== itemToDelete));
      showSnackbar('Registro eliminado con éxito', 'success');
     
    } catch (error) {
      console.error('Error eliminando registro:', error);
      showSnackbar('El registro no fue eliminado', 'error');
    }
    setDialogOpen(false);
  };

  const handleCloseDialog = () => setDialogOpen(false);
  const handleSearchChange = (event) => setSearchQuery(event.target.value);

  const handleRefresh = () => {
    setSearchQuery("");
    setPage(0);
    loadSalas("");
  };

  const handleEditSalas = (sala) => {
    navigate('/api/core/salas/editar_salas', { state: { sala } });
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Enter') {
      setPage(0);
      loadSalas(searchQuery);
    }
  };

  return (
    <>
      <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex" alignItems="center">
          <Link to="/api/core/salas/crear_salas">
            <ButtonAdd ariaLabel="añadir nueva sala" />
          </Link>
          &nbsp;
          <RefreshButton onClick={handleRefresh} />
        </Box>

        <Box flexBasis="300px" ml={2}>
          <SearchInput
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Buscar..."
            ariaLabel="Campo de busqueda para salas"
            tooltipTitle="Escriba para buscar"
            onKeyDown={handleSearchKeyDown}
          />
        </Box>
      </Box>
      <Grid className="box-sombra">
        <Breadcrumbs istitulo="true" className="title2" />
        <Box>
          {loading ? <p>Cargando ...</p> : (
            <SalaTable
              salas={salas}
              onDelete={handleDelete}
              onEdit={handleEditSalas}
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
  );
};

export default Salas;
