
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
  const [list, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getToken } = useContext(KeycloakConf);
  const navigate = useNavigate();

  useEffect(() => {
    const loadList = async () => {
      setLoading(true);
      const token = getToken();
      try {
        const data = await findAll(token);
        setData(data);
      } catch (error) {
        console.error('Error cargando la lista:', error);
      } finally {
        setLoading(false);
      }
    };
    loadList();
  }, [getToken]);


  const handleDelete = async (id, itemName) => {
    const confirmed = await SweetAlert.confirmDeletion(itemName);
    if (confirmed) {
      const token = getToken();
      try {
        await remove(token, id);
        setData(list.filter(list => list.id !== id));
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
            list={list}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        )}
      </Box>
    </div>
  );
};

export default ListaValor;

