import axios from "api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "shared/utils/buildPagedRequest";

const base = process.env.REACT_APP_TRIALS_API_URL;
const SORT_FIELD_MAP = {
  nombre: "nombre",
  juez: "juez",
  juzgado: "juzgado",
  horario: "horario",
  estatus: "estatus",
};

export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: SORT_FIELD_MAP });
  const { data } = await axios.get(`${base}/api/core/salas?${params.toString()}`);
  return parsePagedResponse(data, page, pageSize);
};

export const create = async (nuevaSala) => {
  try {

    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/salas`, nuevaSala, {
    });

    return response.data;
  } catch (error) {
    console.error('Error al agregar sala:', error);
    throw error;
  }
};


export const update = async (sala) => {
  try {
    const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/salas`, sala, {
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
    const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/salas/${id}`, {

    });

    return response.data;
  } catch (error) {
    console.error('Error al eliminar sala:', error);
    throw error;
  }
};

export const fetchSalasById = async (id) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/salas/${id}`, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener la sala:', error);
    throw error;
  }
};


export const findAllBloques = async () => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/bloques`, {
    });


    return response.data.content;
  } catch (error) {
    console.error('Error al listar los bloques:', error);
    throw error;
  }
};


export const findAllSecretariosByJuzgado = async (juzgadoId) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/secretarios/${juzgadoId}`);

    return response.data;
  } catch (error) {
    console.error('Error al listar los bloques:', error);
    throw error;
  }
}

export const fetchSalasbyJuzgado = async (idAudiencia, page = 0, size = 10, sort = '', nombre = '') => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/salas/juzgado/${idAudiencia}`, {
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
