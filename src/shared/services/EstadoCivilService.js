
import axios from 'axios';

export const fetchEstadoCivil = async (token) => {
  try {
    const response = await axios.get(`http://localhost:8888/api/core/estadocivil`, {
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