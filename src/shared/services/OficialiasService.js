import axios from "api/axiosConfig";

const SORT_FIELD_MAP = {
  nombre: "nombre",
  direccion: "sede.domicilio.calle",
  telefono: "sede.telefono",
  estatus: "estado",
  tipoOficialiaNombre: "tipoOficialia.nombre",
};

export const fetchOficialias = async (
  {
    page = 0,
    pageSize = 25,
    sortModel = [],
    filters = {}
  }) => {

  try {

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
    const {
      nombre,
      materia,
      direccion,
      telefono,
      estatus
    } = filters || {};

    if (nombre) params.set("nombre", nombre);
    if (materia) params.set("materia", materia);
    if (direccion) params.set("direccion", direccion);
    if (telefono) params.set("telefono", telefono);
    if (estatus) params.set("estatus", estatus);

    const base = process.env.REACT_APP_TRIALS_API_URL;
    const url = `${base}/api/core/oficialias?${params.toString()}`;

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
  } catch (error) {
    console.error("Error al listar oficialias:", error);
    throw error;
  }
};


export const fetchOficialiasById = async (id) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias/${id}`, {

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

    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, nuevaOficialia, {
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
    const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias`, oficialia, {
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
    const response = await axios.delete(process.env.REACT_APP_TRIALS_API_URL + `/api/core/oficialias/${id}`, {
    });

    return response.data; // Devuelve información sobre la eliminación
  } catch (error) {
    console.error('Error al eliminar oficialia:', error);
    throw error;
  }
};
