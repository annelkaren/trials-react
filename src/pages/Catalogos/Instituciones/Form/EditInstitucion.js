import { useLocation, useNavigate } from "react-router-dom";
import FormInstitucion from "./FormInstitucion";


const EditInstitucion = () => {
    const location = useLocation();
    const { item } = location.state || {};
   
    const navigate = useNavigate();

    return (
        <>
        { item ? (
            <FormInstitucion
                onAdd={async () => {
                    navigate('/api/core/instituciones')
                }}
                onEdit={item}
            />
        )  : ( <p>No se encontró el registro.</p>) }
        </>
    );
}

export default EditInstitucion;
