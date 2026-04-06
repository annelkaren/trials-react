import { useLocation, useNavigate, useParams } from 'react-router-dom';
import FormSede from './FormSede';

const EditSede = () => {
  const { sedeId } = useParams();
  const location = useLocation();
  const stateId = location.state?.item?.id;
  const resolvedSedeId = sedeId || stateId;
  const navigate = useNavigate();

  return (
    <div>
      {resolvedSedeId ? (
        <FormSede
          onAdd={async () => {
            navigate('/api/core/sedes');
          }}
          sedeId={resolvedSedeId}
        />
      ) : (
        <p>No se encontro el registro.</p>
      )}
    </div>
  );
};

export default EditSede;
