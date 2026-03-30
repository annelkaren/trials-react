import FormSede from './FormSede';
import { useNavigate } from 'react-router-dom';

const CreateSede = () => {
    const navigate = useNavigate();

    const handleAdd = async () => {
        navigate('/api/core/sedes');
    };

    return (
        <div>
            <FormSede onAdd={handleAdd} />
        </div>
    );
};

export default CreateSede;

