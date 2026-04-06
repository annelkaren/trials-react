import axios from "api/axiosConfig";

const SORT_FIELD_MAP = {
  nombre: "nombre",
  centroTrabajo: "centroTrabajo",
  email: "email",
  celular: "celular",
  estatus: "estatus"
}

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


//End points para catalogo personas:
export const fetchPersonas = async ({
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

  //filtros:
  const { key, nombre, centroTrabajo, email, celular, estatus } = filters || {};

  if(key) params.set("key", key);
  if(nombre) params.set("nombre", nombre);
  if(centroTrabajo) params.set("centroTrabajo", centroTrabajo);
  if(email) params.set("email", email);
  if(celular) params.set("celular", celular);
  if(estatus) params.set("estatus", estatus);

  const base = process.env.REACT_APP_TRIALS_API_URL;
  const url = `${base}/api/core/personas?${params.toString()}`;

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
