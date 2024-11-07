import axios from "axios";

export const fetchRubrosAutoComplete = async (token, page = 0, size = 10, idDocumento, nombre = '') => {
  
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/acuerdorubros/autocomplete/${idDocumento}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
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