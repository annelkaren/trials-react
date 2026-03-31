import axios from "api/axiosConfig";

const SORT_FIELD_MAP = {
  nombre: "nombre",
  domicilio: "domicilio.calle",
  telefono: "telefono",
};

export const fetchOficialias = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  try {
    const sort = sortModel.length > 0 
      ? `${SORT_FIELD_MAP[sortModel[0].field] || sortModel[0].field},${sortModel[0].sort}` 
      : "";

    const response = await axios.get(`${process.env.REACT_APP_TRIALS_API_URL}/api/core/oficialias`, {
      params: {
        page,
        size: pageSize,
        sort,
        ...filters,
      },
    });

    return {
      rows: response.data.content,
      total: response.data.page?.totalElements || 0,
      page: response.data.page?.number || 0,
      pageSize: response.data.page?.size || 25,
      totalPages: response.data.page?.totalPages || 0,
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
