import axios from "api/axiosConfig";
const SORT_FIELD_MAP = {
  nombre: "nombre",
  domicilio: "domicilio.calle",
  telefono: "telefono",
  estatus: "estatus"
}

export const fetchInstituciones = async ({
  page = 0,
  pageSize = 25,
  sortModel = [],
  filters = {},
}) => {

  const params = new URLSearchParams();

  // Paginación
  params.set("page", page);
  params.set("size", pageSize);

  // Orden
  if (Array.isArray(sortModel)) {
    sortModel.forEach(({ field, sort }) => {
      if (!field || !sort) return;
      const mapped = SORT_FIELD_MAP[field] || field;
      params.append("sort", `${mapped},${sort}`);
    });
  }

  // Filtros
  const { key, nombre, domicilio, telefono, estatus } = filters || {};
  if (key) params.set("key", key);
  if (nombre) params.set("nombre", nombre);
  if (domicilio) params.set("domicilio", domicilio);
  if (telefono) params.set("telefono", telefono);
  if(estatus) params.set("estatus", estatus);

  const base = process.env.REACT_APP_TRIALS_API_URL;
  const url = `${base}/api/core/instituciones?${params.toString()}`;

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
