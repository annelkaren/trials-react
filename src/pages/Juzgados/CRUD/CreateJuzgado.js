import React, { useContext } from 'react';
import FormJuzgado from './Formulario/FormJuzgado'; 
import KeycloakConf from '../../../api/keycloakConf'; 

const CreateJuzgado = () => {
  const { getToken } = useContext(KeycloakConf);

  const handleAddJuzgado = async () => {
  
  };

  return (
    <div>
      <h1>Nuevo Juzgado</h1>
      <FormJuzgado
        token={getToken()}
        onAddJuzgado={handleAddJuzgado}
      />
    </div>
  );
};

export default CreateJuzgado;

