import axios from "../../api/axiosConfig";

// Función para obtener todos los juzgados
const SORT_FIELD_MAP = {
    nombre: "nombre",
    materia: "materia.nombre",
    estatus: "estatus",
};

// Función para obtener todos los juzgados
export const fetchJuzgados = async ({
    page = 0,
    pageSize = 25,
    sortModel = [],
    filters = {} }) => {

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

    const { key, nombre, materia, estatus } = filters || {};

    if (key) params.set("key", key);
    if (nombre) params.set("nombre", nombre);
    if (materia) params.set("materia", materia);
    if (estatus) params.set("estatus", estatus);


    const base = process.env.REACT_APP_TRIALS_API_URL;
    const url = `${base}/api/core/juzgados?${params.toString()}`;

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

export const addJuzgado = async (nuevoJuzgado) => {
    try {

        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados`, nuevoJuzgado, {

        });

        return response.data; // Devuelve la respuesta al agregar un juzgado
    } catch (error) {
        console.error('Error al agregar juzgado:', error);
        throw error;
    }
};


export const updateJuzgado = async (juzgado) => {
    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados`, juzgado, {
        });
        return response.data; // Devuelve la respuesta de la API
    } catch (error) {
        console.error('Error al actualizar juzgado:', error);
        throw error;
    }
};

// Función para eliminar un juzgado
export const deleteJuzgado = async (id) => {
    try {
        const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/${id}`, {

        });

        return response.data; // Devuelve información sobre la eliminación
    } catch (error) {
        console.error('Error al eliminar juzgado:', error);
        throw error;
    }
};


export const updateStatus = async (id, status) => {
    try {
        const response = await axios.patch(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/${id}/status/${status}`,
            {},
            {

            }
        );

        return response.data;
    } catch (error) {
        console.log('Error al actualizar el estado del documento: ', error);

    }
};

export const fetchJuzgadoById = async (id) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/${id}`, {
        });
        if (!response.data) {
            throw new Error('No se encontró el juzgado');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener el juzgado:', error);
        if (error.response) {
            console.error('Respuesta del servidor:', error.response.data);
            console.error('Código de estado:', error.response.status);
        }
        throw new Error('No se pudo obtener el juzgado. Por favor, verifica la conexión e intenta de nuevo.');
    }
};

export const fetchJuzgadosAutocomplete = async (page = 0, size = 10, sort = '', key = '') => {
    try {
        const params = new URLSearchParams();
        params.append("sort", encodeURI('materia.nombre'));
        params.append("sort", encodeURI('nombre'));
        params.append("key", key);
        params.append("size", size);

        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/autocomplete`, {
            params: params,
        });

        return response.data;
    } catch (error) {
        console.error('Error al buscar juzgados:', error);
        throw error;
    }
};

export const fetchJuzgadoAllByEstatusInactiveOrActive = async (id) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/allJuzgados`, {

        });
        if (!response.data) {
            throw new Error('No se encontró el juzgado relacionado a la oficialia');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener el juzgado relacionado a la oficialia:', error);
        if (error.response) {
            console.error('Respuesta del servidor:', error.response.data);
            console.error('Código de estado:', error.response.status);
        }
        throw new Error('No se pudo obtener el juzgado relacionado a la oficialia. Por favor, verifica la conexión e intenta de nuevo.');
    }
};

export const fetchJuzgadoByOficialiaId = async (id) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/oficialias/${id}`, {

        });
        if (!response.data) {
            throw new Error('No se encontró el juzgado relacionado a la oficialia');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener el juzgado relacionado a la oficialia:', error);
        if (error.response) {
            console.error('Respuesta del servidor:', error.response.data);
            console.error('Código de estado:', error.response.status);
        }
        throw new Error('No se pudo obtener el juzgado relacionado a la oficialia. Por favor, verifica la conexión e intenta de nuevo.');
    }
};

export const fetchSalas = async () => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/salas`, {

        });
        if (!response.data) {
            throw new Error('No hay salas disponibles');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener las salas:', error);
        if (error.response) {
            console.error('Respuesta del servidor:', error.response.data);
            console.error('Código de estado:', error.response.status);
        }
        throw new Error('No se pudo obtener las salas. Por favor, verifica la conexión e intenta de nuevo.');
    }
};

export const fetchJuzgadoActual = async () => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/actual`, {

        });
        if (!response.data) {
            throw new Error('No se puede obtener el juzgado actual');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener el juzgado actual:', error);
        if (error.response) {
            console.error('Respuesta del servidor:', error.response.data);
            console.error('Código de estado:', error.response.status);
        }
        throw new Error('No se pudo obtener el juzgado actual. Por favor, verifica la conexión e intenta de nuevo.');
    }
};

export const fetchJuzgadosActive = async () => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/active`, {});
        if (!response.data) {
            throw new Error('No se encontraron juzgados activos');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener juzgados activos:', error);
        throw error;
    }
};
