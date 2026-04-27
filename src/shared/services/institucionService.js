import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";

const base = import.meta.env.REACT_APP_TRIALS_API_URL;

// Base común: gridFilterMapping del DataGrid
const FILTER_MAPPING = {
  nombre: "nombre",
  domicilio: "domicilio",
  telefono: "telefono",
  estado: "estatus"  // Frontend "estado" → Backend "estatus"
};

// SORT_FIELD_MAP heredando la base y sobrescribiendo solo lo diferente
const SORT_FIELD_MAP = {
  ...FILTER_MAPPING,
  domicilio: "domicilio.calle",  // Sort usa nested path (distinto de filter)
  estatus: "estatus"  // Sort key es "estatus" (distinto de filter key "estado")
};

// Objeto centralizado con ambas configuraciones
const GRID_CONFIG = {
  filterMapping: FILTER_MAPPING,
  sortFieldMap: SORT_FIELD_MAP
};

export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: GRID_CONFIG.sortFieldMap });
  const { data } = await axios.get(`${base}/api/core/instituciones?${params.toString()}`);
  return parsePagedResponse(data, page, pageSize);
};

export const fetchInstitucionesAutoComplete = async (page = 0, size = 10,  nombre = '') => {
  
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/autocomplete`, {
      params: {
        page,
        size,
        nombre
      },
    });
 
    
    return response.data;
  } catch (error) {
    console.error('Error al listar Instituciones:', error);
    throw error;
  }
};


export const fetchAllInstituciones = async () => {
  
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/all`);
      
    return response.data;
  } catch (error) {
    console.error('Error al listar Instituciones:', error);
    throw error;
  }
};


export const fetchAllTribunales = async (tipo) => {
  
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/tribunales/${tipo}`);
      
    return response.data;
  } catch (error) {
    console.error(`Error al listar tribunales ${tipo}`, error);
    throw error;
  }
};

export const create = async (data) => {

  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones`, data, {
    
    });

    return response.data;
  } catch (error) {
    console.error('Error al agregar el registro:', error);
    throw error;
  }
};

export const update = async (data) => {
  try {
    const response = await axios.put(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones`, data, {
    });
    return response.data;
  } catch (error) {
    console.error('Error al actualizar el registro:', error);
    throw error;
  }
};

export const remove = async (id) => {
  try {
    const response = await axios.delete(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/${id}`, {
      
    });

    return response.data;
  } catch (error) {
    console.error('Error al eliminar el registro:', error);
    throw error;
  }
};


export const fetchById = async (id) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/${id}`, {
      
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener el registro:', error);
    throw error;
  }
};

export const fetchTribunales = async () => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/tribunales`, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener los Tribunales Federales', error);
    throw error;
  }
};

// Exportar GRID_CONFIG para que las páginas lo importen
export { GRID_CONFIG };
