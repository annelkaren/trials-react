import React, { useEffect, useState, useContext } from 'react';
import JuzgadosTable from './CRUD/JuzgadosTable';
import KeycloakConf from '../../api/keycloakConf';
import { Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import SweetAlert from '../../components/Alert/SweetAlertDelete/SweetAlertDelete';
import ButtonAdd from '../../components/Button/ButtonAdd';
import RefreshButton from '../../components/Button/RefreshButton';
import { deleteJuzgado, fetchJuzgados } from '../../shared/services/JuzgadosService';
const Juzgados = () => {

  const [juzgados, setJuzgados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const { getToken } = useContext(KeycloakConf);
  const navigate = useNavigate();

  const loadJuzgados = async () => {
    setLoading(true);
    const token = getToken();
    try {
      const juzgadosData = await fetchJuzgados(token, page, rowsPerPage);
      console.log(juzgadosData);
      setJuzgados(juzgadosData.content);
      setPageable(juzgadosData.page);
    } catch (error) {
      console.error('Error cargando juzgados:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJuzgados();
  }, [getToken, page, rowsPerPage]);

  const handleDeleteJuzgado = async (id, itemName) => {
    const confirmed = await SweetAlert.confirmDeletion(itemName);
    if (confirmed) {
      const token = getToken();
      try {
        await deleteJuzgado(token, id);
        setJuzgados(juzgados.filter(juzgado => juzgado.id !== id));
        SweetAlert.showSuccess(itemName);
      } catch (error) {
        console.error('Error eliminando juzgado:', error);
        SweetAlert.showError(itemName);
      }
    } else {
      SweetAlert.showError(itemName);
    }
  };

  const handleRefresh = (item) => {
    loadJuzgados();
  };

  const handleEditJuzgado = (juzgado) => {
    navigate('/api/core/juzgados/editar_juzgado', { state: { juzgado } });
  };

  return (
    <div>
      <h1>Juzgados</h1>
      <Box mb={2} display="flex" >
        <RefreshButton onClick={handleRefresh} />
        &nbsp;
        <Link to="/api/core/juzgados/crear_juzgado">
          <ButtonAdd ariaLabel="añadir nuevo juzgado" />
        </Link>
      </Box>
      <Box>
        {loading ? <p>Cargando...</p> : (
          <JuzgadosTable
            juzgados={juzgados}
            onDelete={handleDeleteJuzgado}
            onEdit={handleEditJuzgado}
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

export default Juzgados;
