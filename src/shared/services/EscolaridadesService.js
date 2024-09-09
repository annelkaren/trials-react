
import axios from 'axios';

export const fetchEscolaridades = async (token) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/rest/api/core/escolaridades`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    });

    return response.data.content;
  } catch (error) {
    console.error('Error al listar escolaridades:', error);
    throw error;
  }
};