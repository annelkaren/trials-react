import axios from "api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "shared/utils/buildPagedRequest";

const base = process.env.REACT_APP_TRIALS_API_URL;
const SORT_FIELD_MAP = {
  nombre: "nombre",
  domicilio: "domicilio.calle",
  telefono: "telefono",
  estatus: "estatus",
};

export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: SORT_FIELD_MAP });
  const { data } = await axios.get(`${base}/api/core/instituciones?${params.toString()}`);
  return parsePagedResponse(data, page, pageSize);
};

export const fetchInstitucionesAutoComplete = async (page = 0, size = 10,  nombre = '') => {
  
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/autocomplete`, {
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
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/all`);
      
    return response.data;
  } catch (error) {
    console.error('Error al listar Instituciones:', error);
    throw error;
  }
};


export const fetchAllTribunales = async (tipo) => {
  
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/tribunales/${tipo}`);
      
    return response.data;
  } catch (error) {
    console.error(`Error al listar tribunales ${tipo}`, error);
    throw error;
  }
};

export const create = async (data) => {

  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones`, data, {
    
    });

    return response.data;
  } catch (error) {
    console.error('Error al agregar el registro:', error);
    throw error;
  }
};

export const update = async (data) => {
  try {
    const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones`, data, {
    });
    return response.data;
  } catch (error) {
    console.error('Error al actualizar el registro:', error);
    throw error;
  }
};

export const remove = async (id) => {
  try {
    const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/${id}`, {
      
    });

    return response.data;
  } catch (error) {
    console.error('Error al eliminar el registro:', error);
    throw error;
  }
};


export const fetchById = async (id) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/${id}`, {
      
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener el registro:', error);
    throw error;
  }
};

export const fetchTribunales = async () => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/instituciones/tribunales`, {
    
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener los Tribunales Federales', error);
    throw error;
  }
};
