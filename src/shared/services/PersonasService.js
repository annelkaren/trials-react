import axios from "api/axiosConfig";

// Función para obtener todos los juzgados
export const fetchEncargadosCarrito = async () => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/encargadocarrito`, {    });
        return response.data;
    } catch (error) {
        console.error('Error al obtener los Encargados del Carrito:', error);
        throw error;
    }
};

export const fetchPersonalTurnado = async () => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/turnado`, {
            
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener el Personal Turnado:', error);
        throw error;
    }
};

export const updatePassword = async (data) => {
    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/changePassword`, data, {});
        return response;
    } catch (error) {
        console.error('Error al actualizar la contraseña:', error);
        throw error;
    }
};
