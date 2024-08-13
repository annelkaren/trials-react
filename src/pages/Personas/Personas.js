
import React, { useEffect, useState, useContext } from 'react';
import PersonasTable from './CRUD/PersonasTable'; 
import { fetchPersonas, deletePersonas } from './PersonasService'; 
import KeycloakConf from '../../api/keycloakConf'; 
import FormPersona from './CRUD/Formulario/FormPersona';
import { Box } from '@mui/material';

const Personas = () => {
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [personaToEdit, setPersonaToEdit] = useState(null); 
  const { getToken } = useContext(KeycloakConf);

  useEffect(() => {
    const loadPersonas = async () => {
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

    loadPersonas();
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

  const handleDeletePersona = async (id) => {
    const token = getToken();
    try {
      await deletePersonas(token, id);
      setPersonas(personas.filter(persona => persona.id !== id)); 
    } catch (error) {
      console.error('Error eliminando persona:', error);
    }
  };

  const handleEditPersona = (persona) => {
    setPersonaToEdit(persona); // Configura la persona a editar
  };

  return (
    <div>
      <h1>Personas</h1>
      <Box mb={2}>
        <FormPersona 
          token={getToken()} 
          onAddPersona={handleAddPersona} 
          personaToEdit={personaToEdit}
          onEdit={() => {
            setPersonaToEdit(null); 
            handleAddPersona(); // Recarga la lista de personas después de editar
          }}
        />
      </Box>
      <Box>
        {loading ? <p>Cargando...</p> : (
          <PersonasTable 
            personas={personas} 
            onDelete={handleDeletePersona} 
            onEdit={handleEditPersona} // Pasamos la función de editar
          />
        )}
      </Box>
    </div>
  );
};

export default Personas;
