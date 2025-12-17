import { useLocation, useNavigate } from 'react-router-dom';
import FormBloque from './FormBloque';

const EditBloque = () => {
  const location = useLocation();
  const { item } = location.state || {};
  const navigate = useNavigate();

  return (
    <div>
      {item ? (
        <FormBloque
          onAdd={async () => {
            navigate('/api/core/bloques');
          }}
          onEdit={item}
        />
      ) : (
        <p>No se encontró el registro.</p>
      )}
    </div>
  );
};

export default EditBloque;
