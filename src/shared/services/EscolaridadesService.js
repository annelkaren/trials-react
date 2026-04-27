
import axios from "@/api/axiosConfig";

export const fetchEscolaridades = async () => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/escolaridades`, { });

    return response.data.content;
  } catch (error) {
    console.error('Error al listar escolaridades:', error);
    throw error;
  }
};
