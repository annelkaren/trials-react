import axios from "../../../api/axiosConfig";

export const findAll = async (page = 0, size = 25, sort = 'estado,nombre') => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/sedes`, {
           
            params: {
                page,
                size,
                sort,
            },
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar los registros:', error);
        throw error;
    }
};

export const create = async (data, photo) => {
    try {
        const formData = new FormData();
        formData.append('sede', JSON.stringify(data));
        formData.append('photo', photo);

        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/sedes`, formData, {
            
        });

        return response.data;
    } catch (error) {
        console.error('Error al agregar el registro:', error);
        throw error;
    }
};


export const update = async (data, photo) => {
    try {
        const formData = new FormData();
        formData.append('sede', JSON.stringify(data));
        formData.append('photo', photo);

        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/sedes`, formData, {
        });
        return response.data;
    } catch (error) {
        console.error('Error al actualizar el registro:', error);
        throw error;
    }
};

export const remove = async (id) => {
    try {
        const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/sedes/${id}`, {
           
        });

        return response.data;
    } catch (error) {
        console.error('Error al eliminar el registro:', error);
        throw error;
    }
};

export const fetchById = async (id) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/sedes/${id}`, {
           
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener el registro:', error);
        throw error;
    }
};

export const fetchSedesDomicilio = async (page = 0, size = 25, sort = '') => {
    try {
        const response = await axios.get(`${process.env.REACT_APP_TRIALS_API_URL}/api/core/sedes/domicilios`, {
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