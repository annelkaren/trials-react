import React, { useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom'; 
import FormSala from './Formulario/FormSala'; 
import KeycloakConf from '../../../api/keycloakConf';

const EditSala = () => {
  const location = useLocation();
  const { sala } = location.state || {};
  const { getToken } = useContext(KeycloakConf);
  
  const navigate = useNavigate(); // Inicializa useNavigate

  return (
    <>
      {sala ? (
        <FormSala
          token={getToken()}
          onAddSala={async () => { // Maneja la finalización de la edición
            // Aquí, después de actualizar la sala, redireccionamos
            navigate('/api/core/salas'); // Redirigir a la ruta de salas
          }}
          salaToEdit={sala}
        />
      ) : (
        <p>No se encontró el registro.</p>
      )}
    </>
  );
};

export default EditSala;
