import axios from "api/axiosConfig";

const SORT_FIELD_MAP = {
    concepto: "nombre",
    dias: "dias",
    nombreTipoJuicio: "tipoJuicio.nombre",
    estatus: "estatus"
}

export const getConceptos = async ({
    page = 0,
    pageSize = 25,
    sortModel = [],
    filters = {},
}) => {

    const params = new URLSearchParams();

    // Paginación
    params.set("page", page);
    params.set("size", pageSize);

    // Orden (puede haber múltiples)
    if (Array.isArray(sortModel)) {
        sortModel.forEach(({ field, sort }) => {
            if (!field || !sort) return;
            const mapped = SORT_FIELD_MAP[field] || field;
            params.append("sort", `${mapped},${sort}`);
        });
    }

    //filtros:
    const { key, nombre, dias, nombreTipoJuicio, estatus } = filters || {};

    if (key) params.set("key", key);
    if (nombre) params.set("nombre", nombre);
    if (dias) params.set("dias", dias);
    if (nombreTipoJuicio) params.set("nombreTipoJuicio", nombreTipoJuicio);
    if (estatus) params.set("estatus", estatus);

    const base = process.env.REACT_APP_TRIALS_API_URL;
    const url = `${base}/api/core/conceptos/registros?${params.toString()}`;

    const { data } = await axios.get(url);

    const pageMeta = data.page || {};
    const content = Array.isArray(data.content) ? data.content : [];

    return {
        rows: content,
        total: pageMeta.totalElements ?? 0,
        page: pageMeta.number ?? page,
        pageSize: pageMeta.size ?? pageSize,
        totalPages:
            pageMeta.totalPages ??
            Math.ceil((pageMeta.totalElements || 0) / (pageMeta.size || pageSize)),
    };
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
