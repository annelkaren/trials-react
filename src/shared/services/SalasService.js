import axios from "api/axiosConfig";
const SORT_FIELD_MAP = {
  nombre: "nombre",
  juez: "juez",
  juzgado: "juzgado",
  horario: "horario",
  estatus: "estatus"
}

// Función para obtener todas las salas
export const fetchSalas = async ({
  page = 0,
  pageSize = 25,
  sortModel = [],
  filters = {}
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

  // Filtros
  const { key, nombre, juez, juzgado, horario, estatus } = filters || {};

  if (key) params.set("key", key);
  if (nombre) params.set("nombre", nombre);
  if (juez) params.set("juez", juez);
  if (juzgado) params.set("juzgado", juzgado);
  if (horario) params.set("horario", horario);
  if (estatus) params.set("estatus", estatus);


  const base = process.env.REACT_APP_TRIALS_API_URL;
  const url = `${base}/api/core/salas?${params.toString()}`;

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
