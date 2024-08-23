import React, { useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import FormOficialia from './Formulario/FormOficialia';
import KeycloakConf from '../../../api/keycloakConf';

const EditOficialia = () => {
    const location = useLocation();
    const { oficialia } = location.state || {};
    const { getToken } = useContext(KeycloakConf);

    const navigate = useNavigate(); // Inicializa useNavigate

    // const handleEditJuzgado = async () => {

    // };

    return (
        <div>
            <h1>Editar Oficialia</h1>
            {oficialia ? (
                <FormOficialia
                    token={getToken()}
                    onAddOficialia={async () => { // Maneja la finalización de la edición
                        // Aquí, después de actualizar el juzgado, redireccionamos
                        navigate('/api/core/oficialias'); // Redirigir a la ruta de juzgados
                    }}
                    oficialiaToEdit={oficialia}
                />
            ) : (
                <p>No se encontró la oficialia.</p>
            )}
        </div>
    );
};

export default EditOficialia;