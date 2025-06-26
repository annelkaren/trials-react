import axios from 'axios';

// Función para obtener todos los juzgados
export const fetchEncargadosCarrito = async (token) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/encargadocarrito`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener los Encargados del Carrito:', error);
        throw error;
    }
};

export const fetchPersonalTurnado = async (token) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/turnado`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener el Personal Turnado:', error);
        throw error;
    }
};

export const updatePassword = async (token, data) => {
    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/changePassword`, data, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },

        });
        return response;
    } catch (error) {
        console.error('Error al actualizar la contraseña:', error);
        throw error;
    }
};
