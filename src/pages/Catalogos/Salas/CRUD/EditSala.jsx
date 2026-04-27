import { useLocation, useNavigate } from 'react-router-dom'; 
import FormSala from './Formulario/FormSala'; 

const EditSala = () => {
  const location = useLocation();
  
  const { sala } = location.state || {};

  const navigate = useNavigate(); 

  return (
    <>
      {sala ? (
        <FormSala
        onAdd={() => navigate('/api/core/salas')}
        onEdit={sala}
      />
      ) : (
        <p>No se encontró el registro.</p>
      )}
    </>
  );
};

export default EditSala;
