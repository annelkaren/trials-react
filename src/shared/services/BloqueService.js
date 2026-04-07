import axios from "api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "shared/utils/buildPagedRequest";

const base = process.env.REACT_APP_TRIALS_API_URL;
const SORT_FIELD_MAP = {
    horaInicial: "horaInicial",
    horaFinal: "horaFinal",
    estatus: "estatus",
};

export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
    const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: SORT_FIELD_MAP });
    const { data } = await axios.get(`${base}/api/core/bloques?${params.toString()}`);
    return parsePagedResponse(data, page, pageSize);
};

export const create = async (data) => {
    try {
        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/bloques`, data, {});

        return response.data;
    } catch (error) {
        console.error('Error al agregar el registro:', error);
        throw error;
    }
};


export const update = async (data) => {
    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/bloques`, data, {});
        return response.data;
    } catch (error) {
        console.error('Error al actualizar el registro:', error);
        throw error;
    }
};

export const remove = async (id) => {
    try {
        const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/bloques/${id}`, {});
        return response.data;
    } catch (error) {
        console.error('Error al eliminar el registro:', error);
        throw error;
    }
};

export const fetchById = async (id) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/bloques/${id}`, {

        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener el registro:', error);
        throw error;
    }
};
