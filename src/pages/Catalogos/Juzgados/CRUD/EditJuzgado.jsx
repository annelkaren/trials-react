import { useLocation, useNavigate, useParams } from "react-router-dom";
import FormJuzgado from "./Formulario/FormJuzgado";

const EditJuzgado = () => {
    const { juzgadoId } = useParams();
    const location = useLocation();
    const stateId = location.state?.juzgado?.id;
    const resolvedJuzgadoId = juzgadoId || stateId;
   
    const navigate = useNavigate();

    return (
        <div>
            {resolvedJuzgadoId ? (
                <FormJuzgado
                    onAddJuzgado={async () => {
                        navigate('/api/core/juzgados')
                    }}
                    juzgadoId={resolvedJuzgadoId}
                />
            ) : (
                <p>No se encontró el juzgado.</p>
            )}
        </div>
    );
}

export default EditJuzgado;
