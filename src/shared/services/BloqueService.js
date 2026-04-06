import axios from "api/axiosConfig";

const SORT_FIELD_MAP = {
    horaInicial: "horaInicial",
    horaFinal: "horaFinal",
    estatus: "estatus"
}

export const findAll = async ({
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
    const { key, horaInicial, horaFinal, estatus } = filters || {};

    if (key) params.set("key", key);
    if (horaInicial) params.set("horaInicial", horaInicial);
    if (horaFinal) params.set("horaFinal", horaFinal);
    if (estatus) params.set("estatus", estatus);

    const base = process.env.REACT_APP_TRIALS_API_URL;
    const url = `${base}/api/core/bloques?${params.toString()}`;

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
