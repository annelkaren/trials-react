import axios from 'axios';

// Función para obtener todos los juzgados
export const fetchJuzgados = async (token, page = 0, size = 10, sort = '') => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/rest/api/core/juzgados`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                page,
                size,
                sort,
            },
        });

        return response.data.content; // Devuelve el contenido de los juzgados
    } catch (error) {
        console.error('Error al listar juzgados:', error);
        throw error;
    }
};

export const addJuzgado = async (token, nuevoJuzgado) => {
    try {

        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/rest/api/core/juzgados`, nuevoJuzgado, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data; // Devuelve la respuesta al agregar un juzgado
    } catch (error) {
        console.error('Error al agregar juzgado:', error);
        throw error;
    }
};


export const updateJuzgado = async (token, juzgado) => {
    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/rest/api/core/juzgados`, juzgado, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },

        });
        return response.data; // Devuelve la respuesta de la API
    } catch (error) {
        console.error('Error al actualizar juzgado:', error);
        throw error;
    }
};

// Función para eliminar un juzgado
export const deleteJuzgado = async (token, id) => {
    try {
        const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/rest/api/core/juzgados/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        return response.data; // Devuelve información sobre la eliminación
    } catch (error) {
        console.error('Error al eliminar juzgado:', error);
        throw error;
    }
};


export const fetchJuzgadoById = async (token, id) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/rest/api/core/juzgados/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener el juzgado:', error);
        throw error;
    }
};
