import React, { useEffect, useState, useContext } from 'react';
import ListaValorTable from './CRUD/ListaValorTable';
import { findAll, remove } from './ListaValorService';
import KeycloakConf from '../../api/keycloakConf';
import { Box, Button } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import SweetAlert from '../../components/Alert/SweetAlertDelete/SweetAlertDelete';
import AddIcon from '@mui/icons-material/Add';
import ButtonAdd from '../../components/Button/ButtonAdd';

const ListaValor = () => {
  const [elementList, setElementList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const { getToken } = useContext(KeycloakConf);
  const navigate = useNavigate();

  useEffect(() => {
    const loadList = async () => {
      setLoading(true);
      const token = getToken();
      try {
        const response = await findAll(token, page, rowsPerPage);
        setElementList(response.data.content);
        setPageable(response.data.page);
      } catch (error) {
        console.error('Error cargando la lista:', error);
      } finally {
        setLoading(false);
      }
    };
    loadList();
  }, [getToken, page, rowsPerPage]);


  const handleDelete = async (id, itemName) => {
    const confirmed = await SweetAlert.confirmDeletion(itemName);
    if (confirmed) {
      const token = getToken();
      try {
        await remove(token, id);
        setElementList(elementList.filter(list => list.id !== id));
        SweetAlert.showSuccess(itemName);
      } catch (error) {
        console.error('Error eliminando registro:', error);
        SweetAlert.showError(itemName);
      }
    } else {
      SweetAlert.showError(itemName);
    }
  };

  const handleEdit = (item) => {
    navigate('/api/core/listavalor/edit', { state: { item } });
  };

  return (
    <div>
      <h1>Lista Valor</h1>
      <Box mb={2}>
        <Link to="/api/core/listavalor/add">
          <ButtonAdd ariaLabel="Añadir nuevo registro" />
        </Link>
      </Box>
      <Box>
        {loading ? <p>Cargando...</p> : (
          <ListaValorTable
            list = {elementList}
            onDelete = {handleDelete}
            onEdit = {handleEdit}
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

export default ListaValor;

