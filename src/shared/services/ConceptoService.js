import axios from "api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "shared/utils/buildPagedRequest";

const base = process.env.REACT_APP_TRIALS_API_URL;
const SORT_FIELD_MAP = {
    concepto: "nombre",
    dias: "dias",
    nombreTipoJuicio: "tipoJuicio.nombre",
    estatus: "estatus",
};

export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
    const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: SORT_FIELD_MAP });
    const { data } = await axios.get(`${base}/api/core/conceptos/registros?${params.toString()}`);
    return parsePagedResponse(data, page, pageSize);
};


export const createConceptos = async (nuevoConcepto) => {
    try {

        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos`, nuevoConcepto, {});

        return response.data;
    } catch (error) {
        console.error('Error al agregar concepto:', error);
        throw error;
    }
};


export const updateStatusConcepto = async (id, status) => {
    try {
        const response = await axios.patch(process.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos/${id}/status/${status}`,
            {},
            {
            }
        );

        return response.data;
    } catch (error) {
        console.log('Error al actualizar el estado del concepto: ', error);

    }
};


export const deleteConcepto = async (id) => {
    try {
        const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos/${id}`, {});

        return response.data;
    } catch (error) {
        console.error('Error al eliminar conceptos:', error);
        throw error;
    }
};


export const findByConceptoId = async (id) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos/conceptoJuicio/${id}`, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener concepto', error);
        throw error;
    }
};

export const updateConceptos = async (nuevoConcepto) => {

    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos`, nuevoConcepto, {});

        return response.data;
    } catch (error) {
        console.error('Error al agregar concepto:', error);
        throw error;
    }
};
