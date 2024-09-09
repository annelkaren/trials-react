import React, { useEffect, useState, useContext } from 'react';
import OficialiasTable from './CRUD/OficialiasTable';
import { fetchOficialias, deleteOficialia } from './OficialiasService';
import KeycloakConf from '../../api/keycloakConf';
import { Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import SweetAlert from '../../components/Alert/SweetAlertDelete/SweetAlertDelete';
import ButtonAdd from '../../components/Button/ButtonAdd';
import RefreshButton from '../../components/Button/RefreshButton';

const Oficialias = () => {

  const [oficialias, setOficialias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const { getToken } = useContext(KeycloakConf);
  const navigate = useNavigate();

  const loadOficialias = async () => {
    setLoading(true);
    const token = getToken();
    try {
      const [oficialiasData] = await Promise.all([
        fetchOficialias(token),
      ]);
      setOficialias(oficialiasData);
    } catch (error) {
      console.error('Error cargando oficialias:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadOficialias = async () => {
      setLoading(true);
      const token = getToken();
      try {
        const [oficialiasData] = await Promise.all([
          fetchOficialias(token, page, rowsPerPage),
        ]);
        setOficialias(oficialiasData.data.content);
        setPageable(oficialiasData.data.page);
      } catch (error) {
        console.error('Error cargando oficialias:', error);
      } finally {
        setLoading(false);
      }
    };
    loadOficialias();
  }, [getToken, page, rowsPerPage]);

  const handleDeleteOficialia = async (id, itemName) => {
    const confirmed = await SweetAlert.confirmDeletion(itemName);
    if (confirmed) {
      const token = getToken();
      try {
        await deleteOficialia(token, id);
        setOficialias(oficialias.filter(oficialia => oficialia.id !== id));
        SweetAlert.showSuccess(itemName);
      } catch (error) {
        console.error('Error eliminando oficialia:', error);
        SweetAlert.showError(itemName);
      }
    } else {
      SweetAlert.showError(itemName);
    }
  };

  const handleRefresh = (item) => {
    loadOficialias();
  };

  const handleEditOficialia = (oficialia) => {
    navigate('/api/core/oficialias/editar_oficialia', { state: { oficialia } });
  };

  return (
      <div>
        <h1>Oficialias</h1>
        <Box mb={2} display="flex" >
          <RefreshButton onClick={handleRefresh} />
          &nbsp;
          <Link to="/api/core/oficialias/crear_oficialia">
            <ButtonAdd ariaLabel="añadir nueva oficialia" />
          </Link>
        </Box>
        <Box>
          {loading ? <p>Cargando...</p> : (
              <OficialiasTable
                  oficialias={oficialias.map(oficialia => ({
                    ...oficialia,
                  }))}
                  onDelete={handleDeleteOficialia}
                  onEdit={handleEditOficialia}
                  pageable = {pageable}
                  page = {page}
                  setPage = {setPage}
                  rowsPerPage = {rowsPerPage}
                  setRowsPerPage = {setRowsPerPage}
              />
          )}
        </Box>
      </div>
  );
};

export default Oficialias;