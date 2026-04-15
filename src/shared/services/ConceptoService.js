import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";

const base = import.meta.env.REACT_APP_TRIALS_API_URL;

// Base común: gridFilterMapping del DataGrid
const FILTER_MAPPING = {
    concepto: "nombre",
    dias: "dias",
    nombreTipoJuicio: "nombreTipoJuicio",
    estado: "estatus"  // Frontend "estado" → Backend "estatus"
};

// SORT_FIELD_MAP heredando la base
const SORT_FIELD_MAP = {
    ...FILTER_MAPPING,
    estatus: "estatus"  // Sort key es "estatus" (distinto de filter key "estado")
};

// Objeto centralizado con ambas configuraciones
const GRID_CONFIG = {
    filterMapping: FILTER_MAPPING,
    sortFieldMap: SORT_FIELD_MAP
};

export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
    const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: GRID_CONFIG.sortFieldMap });
    const { data } = await axios.get(`${base}/api/core/conceptos/registros?${params.toString()}`);
    return parsePagedResponse(data, page, pageSize);
};


export const createConceptos = async (nuevoConcepto) => {
    try {

        const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos`, nuevoConcepto, {});

        return response.data;
    } catch (error) {
        console.error('Error al agregar concepto:', error);
        throw error;
    }
};


export const updateStatusConcepto = async (id, status) => {
    try {
        const response = await axios.patch(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos/${id}/status/${status}`,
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
        const response = await axios.delete(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos/${id}`, {});

        return response.data;
    } catch (error) {
        console.error('Error al eliminar conceptos:', error);
        throw error;
    }
};


export const findByConceptoId = async (id) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos/conceptoJuicio/${id}`, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener concepto', error);
        throw error;
    }
};

export const updateConceptos = async (nuevoConcepto) => {

    try {
        const response = await axios.put(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos`, nuevoConcepto, {});

        return response.data;
    } catch (error) {
        console.error('Error al agregar concepto:', error);
        throw error;
    }
};

// Exportar GRID_CONFIG para que las páginas lo importe n
export { GRID_CONFIG };
