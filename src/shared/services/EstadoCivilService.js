
import axios from 'axios';

export const fetchEstadoCivil = async (token) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/rest/api/core/estadocivil`, {
      headers: {
        Authorization: `Bearer ${token}`,
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar estados civiles:', error);
    throw error;
  }
};