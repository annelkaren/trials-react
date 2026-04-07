import axios from "api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "shared/utils/buildPagedRequest";

const base = process.env.REACT_APP_TRIALS_API_URL;
const SORT_FIELD_MAP = {
  nombre: "nombre",
  centroTrabajo: "centroTrabajo",
  email: "email",
  celular: "celular",
  estatus: "estatus",
};

// Función para obtener todos los juzgados
export const fetchEncargadosCarrito = async () => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/encargadocarrito`, {});
    return response.data;
  } catch (error) {
    console.error('Error al obtener los Encargados del Carrito:', error);
    throw error;
  }
};

export const fetchPersonalTurnado = async () => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/turnado`, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener el Personal Turnado:', error);
    throw error;
  }
};

export const updatePassword = async (data) => {
  try {
    const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/changePassword`, data, {});
    return response;
  } catch (error) {
    console.error('Error al actualizar la contraseña:', error);
    throw error;
  }
};


export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: SORT_FIELD_MAP });
  const { data } = await axios.get(`${base}/api/core/personas?${params.toString()}`);
  return parsePagedResponse(data, page, pageSize);
};

export const addPersona = async (nuevaPersona) => {
  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas`, nuevaPersona, {

    });

    return response.data;
  } catch (error) {
    console.error('Error al agregar persona:', error);
    throw error;
  }
};

export const updatePersona = async (persona) => {
  try {
    const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas`, persona, {

    });
    return response.data; // Devuelve la respuesta de la API
  } catch (error) {
    console.error('Error al actualizar persona:', error);
    throw error;
  }
};

export const deletePersonas = async (psid) => {
  try {
    await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/${psid}`, {
    });
  } catch (error) {
    console.error('Error al eliminar persona:', error);
    throw error;
  }
}

export const fetchPersonaById = async (id) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/${id}`, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener una persona:', error);
    throw error;
  }
};

export const fetchPersonaByCurp = async (curp) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/curp/${curp}`, {
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener una persona:', error);
    throw error;
  }
};

export const fetchAllJueces = async (juzgadoId) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/jueces/${juzgadoId}`, {
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener jueces:', error);
    throw error;
  }
};

export const fetchAllJuecesFromSala = async (juzgadoId) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/jueces/${juzgadoId}/sala`, {
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener jueces:', error);
    throw error;
  }
};

export const fetchAllCentroTrabajo = async () => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/centrostrabajo`, {

    });

    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    } else if (data && Array.isArray(data)) {
      return data;
    } else {
      return [];
    }
  } catch (error) {
    console.error('Error al listar los Centros de Trabajo', error);
    throw error;
  }
};


export const fetchPersonasDocumento = async (carpetaId, tipoParte) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/personasdocumentos/${carpetaId}/${tipoParte}`, {});
    return response.data;
  } catch (error) {
    console.error('Error al listar a las personas', error);
    throw error;
  }
};
