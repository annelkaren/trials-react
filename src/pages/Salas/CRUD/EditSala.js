import React, { useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom'; 
import FormSala from './Formulario/FormSala'; 
import KeycloakConf from '../../../api/keycloakConf';

const EditSala = () => {
  const location = useLocation();
  console.log(location);
  
  const { sala } = location.state || {};
  const { getToken } = useContext(KeycloakConf);
  
  const navigate = useNavigate(); // Inicializa useNavigate

  return (
    <>
      {sala ? (
        <FormSala
        token={getToken()}
        onAdd={() => navigate('/api/core/salas')} // Cambié `onAddSala` a `onAdd`
        onEdit={sala} // Cambié `salaToEdit` a `onEdit`
      />
      ) : (
        <p>No se encontró el registro.</p>
      )}
    </>
  );
};

export default EditSala;
