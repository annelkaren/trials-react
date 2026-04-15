import axios from "../../api/axiosConfig";

const BASE_URL = import.meta.env.REACT_APP_TRIALS_API_URL + '/api/workflow/archivojudicial';

export const getAll = async (page = 0, size = 10, sort = '', key = '') => {
    const params = new URLSearchParams();
    params.append("page", page);
    params.append("size", size);
    params.append("key", key);

    try {
        const response = await axios.get(BASE_URL, { params });
        return response.data;
    } catch (error) {
        console.error('Error al listar envíos de archivo judicial:', error);
        throw error;
    }
};

export const getRecibidos = async (page = 0, size = 10, sort = '', key = '') => {
    const params = new URLSearchParams();
    params.append("page", page);
    params.append("size", size);
    params.append("key", key);

    try {
        const response = await axios.get(`${BASE_URL}/recibidos`, { params });
        return response.data;
    } catch (error) {
        console.error('Error al listar recibidos de archivo judicial:', error);
        throw error;
    }
};

export const getSolicitudes = async (page = 0, size = 10, sort = '', key = '') => {
    const params = new URLSearchParams();
    params.append("page", page);
    params.append("size", size);
    params.append("key", key);

    try {
        const response = await axios.get(`${BASE_URL}/solicitudes`, { params });
        return response.data;
    } catch (error) {
        console.error('Error al listar solicitudes de archivo judicial:', error);
        throw error;
    }
};

export const recibir = async (expedientes) => {
    try {
        const response = await axios.post(BASE_URL, expedientes);
        return response.data;
    } catch (error) {
        console.error('Error al recibir expedientes:', error);
        throw error;
    }
};

export const cancelarSolicitud = async (tipo, id) => {
    try {
        const response = await axios.post(`${BASE_URL}/cancelar/${tipo}/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al cancelar solicitud:', error);
        throw error;
    }
};

export const devolverExpediente = async (tipo, id) => {
    try {
        const response = await axios.post(`${BASE_URL}/devolver/${tipo}/${id}`);
        return response.data;
    } catch (error) {
        console.error('Error al devolver expediente:', error);
        throw error;
    }
};
