import { useLocation, useNavigate } from 'react-router-dom';
import FormPersona from './FormPersona';

const EditPersona = () => {
  const location = useLocation();
  const { item } = location.state || {};
  const navigate = useNavigate();

  return (
    <div>
      {item ? (
        <FormPersona
          onAdd={async () => {
            navigate('/api/core/personas');
          }}
          onEdit={item}
        />
      ) : (
        <p>No se encontró el registro.</p>
      )}
    </div>
  );
};

export default EditPersona;
