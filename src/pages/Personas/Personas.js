
import React, { useEffect, useState, useContext } from 'react';
import PersonasTable from './CRUD/PersonasTable';
import { fetchPersonas } from './PersonasService';
import KeycloakConf from '../../api/keycloakConf';
import { Box } from '@mui/material';
import RefreshButton from '../../components/Button/RefreshButton';
import { useNavigate } from 'react-router-dom';

const Personas = () => {
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getToken } = useContext(KeycloakConf);
  const navigate = useNavigate();

  const loadList = async () => {
    setLoading(true);
    const token = getToken();
    try {
      const data = await fetchPersonas(token);
      setPersonas(data);
    } catch (error) {
      console.error('Error cargando personas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, [getToken]);

  const handleAddPersona = async () => {
    const token = getToken();
    try {
      const data = await fetchPersonas(token); // Recargar la lista de personas después de agregar
      setPersonas(data);
    } catch (error) {
      console.error('Error recargando personas:', error);
    }
  };

  const handleRefresh = (item) => {
    loadList();
  };

  const handleEditPersona = (item) => {
    navigate('/api/core/personas/edit', { state: { item } });
  };

  return (
    <div>
      <h1>Personas</h1>
      <Box mb={2}>
        <RefreshButton onClick={handleRefresh} />
        &nbsp;
      </Box>
      <Box>
        {loading ? <p>Cargando...</p> : (
          <PersonasTable
            personas={personas}
            onEdit={handleEditPersona}
          />
        )}
      </Box>
    </div>
  );
};

export default Personas;
