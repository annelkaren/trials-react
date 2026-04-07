import axios from "api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "shared/utils/buildPagedRequest";

const SORT_FIELD_MAP = {
    nombre: "nombre",
    direccion: "domicilio.calle",
    telefono: "telefono",
    estatus: "estatus",
};

export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
    const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: SORT_FIELD_MAP });
    const base = process.env.REACT_APP_TRIALS_API_URL;
    const { data } = await axios.get(`${base}/api/core/sedes?${params.toString()}`);
    return parsePagedResponse(data, page, pageSize);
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
