import { useLocation, useNavigate, useParams } from "react-router-dom";
import FormInstitucion from "./FormInstitucion";

const EditInstitucion = () => {
    const { institucionId } = useParams();
    const location = useLocation();
    const stateId = location.state?.item?.id;
    const resolvedInstitucionId = institucionId || stateId;
   
    const navigate = useNavigate();

    return (
        <>
            {resolvedInstitucionId ? (
                <FormInstitucion
                    onAdd={async () => {
                        navigate('/api/core/instituciones')
                    }}
                    institucionId={resolvedInstitucionId}
                />
            ) : (
                <p>No se encontró el registro.</p>
            )}
        </>
    );
}

export default EditInstitucion;
