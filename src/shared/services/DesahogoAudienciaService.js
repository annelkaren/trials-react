import axios from "@/api/axiosConfig";

export const fetchDesahogoAudiencias = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/core/desahogoaudiencia`,
        {
         
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error al obtener desahogos de audiencia:', error);
      throw error;
    }
  };
