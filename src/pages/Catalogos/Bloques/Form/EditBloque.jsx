import { useLocation, useNavigate, useParams } from 'react-router-dom';
import FormBloque from './FormBloque';

const EditBloque = () => {
  const { bloqueId } = useParams();
  const location = useLocation();
  const stateId = location.state?.item?.id;
  const resolvedBloqueId = bloqueId || stateId;
  const navigate = useNavigate();

  return (
    <div>
      {resolvedBloqueId ? (
        <FormBloque
          onAdd={async () => {
            navigate('/api/core/bloques');
          }}
          bloqueId={resolvedBloqueId}
        />
      ) : (
        <p>No se encontró el registro.</p>
      )}
    </div>
  );
};

export default EditBloque;
