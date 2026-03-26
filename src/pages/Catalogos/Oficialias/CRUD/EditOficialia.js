import { useLocation, useNavigate } from 'react-router-dom';
import FormOficialia from './Formulario/FormOficialia';

const EditOficialia = () => {
    const location = useLocation();
    const { oficialia } = location.state || {};
  

    const navigate = useNavigate();
    
    return (
        <div>
            {oficialia ? (
                <FormOficialia
                    onAddOficialia={async () => {
                        navigate('/api/core/oficialias');
                    }}
                    oficialiaToEdit={oficialia}
                />
            ) : (
                <p>No se encontró la oficialía.</p>
            )}
        </div>
    );
};

export default EditOficialia;
