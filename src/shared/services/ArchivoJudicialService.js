import axios from "../../api/axiosConfig";

export const getAll = async (token, page = 0, size = 10, sort = '', key = '') => {
    try {
        //defaults 
        const params = new URLSearchParams();
        params.append("page", page);
        params.append("size", size);
        params.append("key", key);
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/archivojudicial`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params:
                params
            ,
        });
        return response.data;
    } catch (error) {
        console.error('Error al listar juzgados:', error);
        throw error;
    }
};

export const getRecibidos = async (token, page = 0, size = 10, sort = '', key = '') => {
    try {
        //defaults 
        const params = new URLSearchParams();
        params.append("page", page);
        params.append("size", size);
        params.append("key", key);
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/archivojudicial/recibidos`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params:
                params
            ,
        });
        return response.data;
    } catch (error) {
        console.error('Error al listar juzgados:', error);
        throw error;
    }
};

export const getSolicitudes = async (token, page = 0, size = 10, sort = '', key = '') => {
    try {
        //defaults 
        const params = new URLSearchParams();
        params.append("page", page);
        params.append("size", size);
        params.append("key", key);
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/archivojudicial/solicitudes`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params:
                params
            ,
        });
        return response.data;
    } catch (error) {
        console.error('Error al listar juzgados:', error);
        throw error;
    }
};

export const recibir = async (token, expedientes) => {
    const url = `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/archivojudicial`;

    try {
        const response = await axios.post(url, expedientes, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        return response.data;
    } catch (error) {
        console.error('Error al recibir expedientes:', error);
        throw error;
    }
};

export const cancelarSolicitud = async (token, tipo, id) => {
    const url = `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/archivojudicial/cancelar/${tipo}/${id}`;

    try {
        const response = await axios.post(url, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        console.log(response.data);
        return response.data;
    } catch (error) {
        console.error('Error al recibir expedientes:', error);
        throw error;
    }
};

export const devolverExpediente = async (token, tipo, id) => {
    const url = `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/archivojudicial/devolver/${tipo}/${id}`;

    try {
        const response = await axios.post(url, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        return response.data;
    } catch (error) {
        console.error('Error al devolver expedientes:', error);
        throw error;
    }
};
