import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";

const base = import.meta.env.REACT_APP_TRIALS_API_URL;

// Base común: gridFilterMapping del DataGrid
const FILTER_MAPPING = {
  nombre: "nombre",
  materiaNombres: "materia",
  tipoOficialiaNombre: "tipo",
  juzgadoNombre: "juzgado",
  estado: "estatus"  // Frontend "estado" → Backend "estatus"
};

// SORT_FIELD_MAP heredando la base y sobrescribiendo solo lo diferente
const SORT_FIELD_MAP = {
  ...FILTER_MAPPING,
  direccion: "sede.domicilio.calle",
  telefono: "sede.telefono",
  estatus: "estado",
  tipoOficialiaNombre: "tipoOficialia.nombre"
};

// Objeto centralizado con ambas configuraciones
const GRID_CONFIG = {
  filterMapping: FILTER_MAPPING,
  sortFieldMap: SORT_FIELD_MAP
};

export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: GRID_CONFIG.sortFieldMap });
  const { data } = await axios.get(`${base}/api/core/oficialias?${params.toString()}`);
  return parsePagedResponse(data, page, pageSize);
};


export const fetchOficialiasById = async (id) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias/${id}`, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al listar oficialias:', error);
    throw error;
  }
};

// Función para agregar una nueva oficialia
export const addOficialia = async (nuevaOficialia) => {
  try {

    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, nuevaOficialia, {
    });

    return response.data; // Devuelve la respuesta al agregar un juzgado
  } catch (error) {
    console.error('Error al agregar oficialia:', error);
    throw error;
  }
};

// Función para actualizar una oficialia
export const updateOficialia = async (oficialia) => {
  try {
    const response = await axios.put(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, oficialia, {
    });
    return response.data; // Devuelve la respuesta de la API
  } catch (error) {
    console.error('Error al actualizar oficialia:', error);
    throw error;
  }
};

// Función para eliminar una oficialia
export const deleteOficialia = async (id) => {
  try {
    const response = await axios.delete(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias/${id}`, {
    });

    return response.data; // Devuelve información sobre la eliminación
  } catch (error) {
    console.error('Error al eliminar oficialia:', error);
    throw error;
  }
};

// Exportar GRID_CONFIG para que las páginas lo importe n
export { GRID_CONFIG };
