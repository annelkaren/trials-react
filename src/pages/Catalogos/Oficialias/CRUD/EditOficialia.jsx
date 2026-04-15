import { useLocation, useNavigate, useParams } from "react-router-dom";
import FormOficialia from "./Formulario/FormOficialia";

const EditOficialia = () => {
    const { oficialiaId } = useParams();
    const location = useLocation();
    const stateId = location.state?.oficialia?.id;
    const resolvedOficialiaId = oficialiaId || stateId;
   
    const navigate = useNavigate();

    return (
        <div>
            {resolvedOficialiaId ? (
                <FormOficialia
                    onAddOficialia={async () => {
                        navigate('/api/core/oficialias')
                    }}
                    oficialiaId={resolvedOficialiaId}
                />
            ) : (
                <p>No se encontró la oficialía.</p>
            )}
        </div>
    );
};

export default EditOficialia;
