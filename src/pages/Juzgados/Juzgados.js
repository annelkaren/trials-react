
import React, { useEffect, useState, useContext } from 'react';
import JuzgadosTable from './CRUD/JuzgadosTable';
import { fetchJuzgados, deleteJuzgado } from './JuzgadosService';
import KeycloakConf from '../../api/keycloakConf'; 
import FormJuzgado from './CRUD/Formulario/FormJuzgado';
import { Box } from '@mui/material';

const Juzgados = () => {
  const [juzgados, setJuzgados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [juzgadoToEdit, setJuzgadoToEdit] = useState(null); 
  const { getToken } = useContext(KeycloakConf);

  useEffect(() => {
    const loadJuzgados = async () => {
      setLoading(true);
      const token = getToken();
      try {
        const data = await fetchJuzgados(token);
        setJuzgados(data);
      } catch (error) {
        console.error('Error cargando juzgados:', error);
      } finally {
        setLoading(false);
      }
    };
    loadJuzgados();
  }, [getToken]);

  const handleAddJuzgado = async () => {
    const token = getToken();
    try {
      const data = await fetchJuzgados(token);
      setJuzgados(data);
    } catch (error) {
      console.error('Error recargando juzgados:', error);
    }
  };

  const handleDeleteJuzgado = async (id) => {
    const token = getToken();
    try {
      await deleteJuzgado(token, id);
      setJuzgados(juzgados.filter(juzgado => juzgado.id !== id));
    } catch (error) {
      console.error('Error eliminando juzgado:', error);
    }
  };

  const handleEditJuzgado = (juzgado) => {
    setJuzgadoToEdit(juzgado); 
  };

  return (
    <div>
      <h1>Juzgados</h1>
      <Box mb={2}>
        <FormJuzgado 
          token={getToken()} 
          onAddJuzgado={handleAddJuzgado} 
          juzgadoToEdit={juzgadoToEdit}
          onEdit={() => {
            setJuzgadoToEdit(null); 
            handleAddJuzgado(); // Recarga la lista de juzgados después de editar
          }}
        />
      </Box>
      <Box>
        {loading ? <p>Cargando...</p> : (
          <JuzgadosTable 
            juzgados={juzgados} 
            onDelete={handleDeleteJuzgado} 
            onEdit={handleEditJuzgado} // Pasamos la función de edición
          />
        )}
      </Box>
    </div>
  );
};

export default Juzgados;
