import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";

const base = import.meta.env.REACT_APP_TRIALS_API_URL;

// Base común: gridFilterMapping del DataGrid
const FILTER_MAPPING = {
    nombre: "nombre",
    materia: "materia",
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
    const { data } = await axios.get(`${base}/api/core/juzgados?${params.toString()}`);
    return parsePagedResponse(data, page, pageSize);
};

export const addJuzgado = async (nuevoJuzgado) => {
    try {

        const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados`, nuevoJuzgado, {

        });

        return response.data; // Devuelve la respuesta al agregar un juzgado
    } catch (error) {
        console.error('Error al agregar juzgado:', error);
        throw error;
    }
};


export const updateJuzgado = async (juzgado) => {
    try {
        const response = await axios.put(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados`, juzgado, {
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
        const response = await axios.delete(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/${id}`, {

        });

        return response.data; // Devuelve información sobre la eliminación
    } catch (error) {
        console.error('Error al eliminar juzgado:', error);
        throw error;
    }
};


export const updateStatus = async (id, status) => {
    try {
        const response = await axios.patch(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/${id}/status/${status}`,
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
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/${id}`, {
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

        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/autocomplete`, {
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
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/allJuzgados`, {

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
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/oficialias/${id}`, {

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
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/salas`, {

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
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/actual`, {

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
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/active`, {});
        if (!response.data) {
            throw new Error('No se encontraron juzgados activos');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener juzgados activos:', error);
        throw error;
    }
};

export const getPonenciasDisponibles = async (materiaId) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/ponencias/${materiaId}`, {});
        if (!response.data) {
            throw new Error('No se encontraron ponencias');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener ponencias de la materia:', materiaId);
        throw error;
    }
};

export const getJuecesPenales = async () => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/jueces`, {});
        if (!response.data) {
            throw new Error('No se encontraron jueces');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener jueces de la materia penal');
        throw error;
    }
};

export const fetchJuzgadosFilter = async (token, materiaId, distritoId) => {
    try{
        const params = new URLSearchParams();
        if (materiaId) params.append("materiaId", materiaId);
        if (distritoId) params.append("distritoId", distritoId);

        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/filtrar?${params.toString()}`, {
            headers:{
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;
    }catch (error){
        console.error('Error al obtener los juzgados filtrados:', error);
        throw error;
    }
}

export const fetchJuzgadosFiltrados = async (token, distritoId, materiaId) => {
  try {
    const params = new URLSearchParams();
    if (distritoId) {
      params.append('distritoId', distritoId);
    }
    if (materiaId) {
      params.append('materiaId', materiaId);
    }

    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/juzgados/select`, { 
        headers: {
            Authorization: `Bearer ${token}`,
        },
        params 

    });
    return response.data;
  } catch (error) {
    console.error("Error al obtener catálogo de juzgados:", error.response || error);
    throw error;
  }
};

// Exportar GRID_CONFIG para que las páginas lo importe n
export { GRID_CONFIG };
