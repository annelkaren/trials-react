import axios from 'axios';

// Función para obtener todas las oficialias
export const fetchOficialias = async (token, page = 0, size = 25, sort = '') => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                page,
                size,
                sort,
            },
        });

        return response.data; // Devuelve el contenido de los juzgados
    } catch (error) {
        console.error('Error al listar oficialias:', error);
        throw error;
    }
};

export const fetchOficialiasById = async (token, id) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        return response.data; 
    } catch (error) {
        console.error('Error al listar oficialias:', error);
        throw error;
    }
};


export const fetchOficialiasMaterias = async (token, page = 0, size = 25, sort = '') => {
    try {
        const response = await axios.get(`${process.env.REACT_APP_TRIALS_API_URL}/api/core/oficialias/oficialiaMateria`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                page,
                size,
                sort,   // Asegúrate de enviar el tamaño
            },
        });

        return response.data; // Devuelve los registros paginados
    } catch (error) {
        console.error('Error al listar oficialias-Materias:', error.response?.status, error.message);
        throw error;
    }
};

export const fetchSedesDomicilio = async (token, page = 0, size = 25, sort = '') => {
    try {
        const response = await axios.get(`${process.env.REACT_APP_TRIALS_API_URL}/api/core/sedes/domicilios`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                page,
                size,
                sort, 
            },
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar los Domicilios de las Sedes:', error.response?.status, error.message);
        throw error;
    }
};


// Función para agregar una nueva oficialia
export const addOficialia = async (token, nuevaOficialia) => {
    try {

        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, nuevaOficialia, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data; // Devuelve la respuesta al agregar un juzgado
    } catch (error) {
        console.error('Error al agregar oficialia:', error);
        throw error;
    }
};

// Función para actualizar una oficialia
export const updateOficialia = async (token, oficialia) => {
    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, oficialia, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },

        });
        return response.data; // Devuelve la respuesta de la API
    } catch (error) {
        console.error('Error al actualizar oficialia:', error);
        throw error;
    }
};

// Función para eliminar una oficialia
export const deleteOficialia = async (token, id) => {
    try {
        const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        return response.data; // Devuelve información sobre la eliminación
    } catch (error) {
        console.error('Error al eliminar oficialia:', error);
        throw error;
    }
};