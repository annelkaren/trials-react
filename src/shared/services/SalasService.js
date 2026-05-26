import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";

const base = import.meta.env.REACT_APP_TRIALS_API_URL;

// Base común: gridFilterMapping del DataGrid
const FILTER_MAPPING = {
  nombre: "nombre",
  juez: "juez",
  juzgado: "juzgado",
  horario: (item) => ({
    horaInicio: Array.isArray(item.value) ? item.value[0] : "",
    horaFin:    Array.isArray(item.value) ? item.value[1] : "",
  }),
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
  const { data } = await axios.get(`${base}/api/core/salas?${params.toString()}`);
  return parsePagedResponse(data, page, pageSize);
};

export const create = async (nuevaSala) => {
  try {

    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/salas`, nuevaSala, {
    });

    return response.data;
  } catch (error) {
    console.error('Error al agregar sala:', error);
    throw error;
  }
};


export const update = async (sala) => {
  try {
    const response = await axios.put(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/salas`, sala, {
    });
    return response;
  } catch (error) {
    console.error('Error al actualizar sala:', error);
    throw error;
  }
};

// Función para eliminar un sala
export const deleteSalas = async (id) => {
  try {
    const response = await axios.delete(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/salas/${id}`, {

    });

    return response.data;
  } catch (error) {
    console.error('Error al eliminar sala:', error);
    throw error;
  }
};

export const updateStatus = async (id, statusOrdinal) => {
  try {
    const response = await axios.patch(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/salas/${id}/status/${statusOrdinal}`);
    return response.data;
  } catch (error) {
    console.error('Error al actualizar estatus de sala:', error);
    throw error;
  }
};

export const fetchSalasById = async (id) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/salas/${id}`, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener la sala:', error);
    throw error;
  }
};


export const findAllBloques = async () => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/bloques`, {
    });


    return response.data.content;
  } catch (error) {
    console.error('Error al listar los bloques:', error);
    throw error;
  }
};


export const findAllSecretariosByJuzgado = async (juzgadoId) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/secretarios/${juzgadoId}`);

    return response.data;
  } catch (error) {
    console.error('Error al listar los bloques:', error);
    throw error;
  }
}

export const fetchSalasbyJuzgado = async (idAudiencia, page = 0, size = 10, sort = '', nombre = '') => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/salas/juzgado/${idAudiencia}`, {
      params: {
        page,
        size,
        sort,
        nombre
      },
    });


    return response.data;
  } catch (error) {
    console.error('Error al listar salas:', error);
    throw error;
  }
};

// Exportar GRID_CONFIG para que las páginas lo importe n
export { GRID_CONFIG };
