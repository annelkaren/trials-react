
import axios from "@/api/axiosConfig";

export const fetchEstadoCivil = async () => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/estadocivil`, {
     
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar estados civiles:', error);
    throw error;
  }
};
