import { useLocation, useNavigate } from 'react-router-dom';
import FormSede from './FormSede';

const EditSede = () => {
  const location = useLocation();
  const { item } = location.state || {};
  const navigate = useNavigate();

  return (
    <div>
      {item ? (
        <FormSede
       
          onAdd={async () => {
            navigate('/api/core/sedes');
          }}
          onEdit={item}
        />
      ) : (
        <p>No se encontró el registro.</p>
      )}
    </div>
  );
};

export default EditSede;
