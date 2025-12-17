import axios from "../../../api/axiosConfig";

export const fetchOficialias = async (page = 0, size = 25, sort = '', searchQuery = '') => { 
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, {
            params: {
                page,       
                size,       
                sort,       
                searchQuery 
            },
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar oficialias:', error);
        throw error;
    }
};


export const fetchOficialiasById = async (id) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias/${id}`, {
          
        });
        return response.data; 
    } catch (error) {
        console.error('Error al listar oficialias:', error);
        throw error;
    }
};

// Función para agregar una nueva oficialia
export const addOficialia = async (nuevaOficialia) => {
    try {

        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, nuevaOficialia, {
        });

        return response.data; // Devuelve la respuesta al agregar un juzgado
    } catch (error) {
        console.error('Error al agregar oficialia:', error);
        throw error;
    }
};

// Función para actualizar una oficialia
export const updateOficialia = async (oficialia) => {
    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, oficialia, {
        });
        return response.data; // Devuelve la respuesta de la API
    } catch (error) {
        console.error('Error al actualizar oficialia:', error);
        throw error;
    }
};

// Función para eliminar una oficialia
export const deleteOficialia = async (id) => {
    try {
        const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias/${id}`, {
        });

        return response.data; // Devuelve información sobre la eliminación
    } catch (error) {
        console.error('Error al eliminar oficialia:', error);
        throw error;
    }
};