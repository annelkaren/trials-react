import axios from 'axios';

/**
 * Función para obtener todos los documentos asignados
 * @param {*} token 
 * @param {*} page 
 * @param {*} size 
 * @param {*} sort 
 * @param {*} key 
 * @returns 
 */
export const fetchAsignados = async (token, page = 0, size = 10, sort = '', key = '') => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/asignados`, { 
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        page,
        size,
        sort,
        key
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al obtener los documentos asignados:', error);
    throw error;
  }
};