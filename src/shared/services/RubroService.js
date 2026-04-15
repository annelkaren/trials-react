import axios from "@/api/axiosConfig";

const url = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/rubro`;

  export const fetchRubrosByProcedimiento = async (procedimientoId) => {
    try {
        const response = await axios.get(
            `${url}/${procedimientoId}`, 
            {
               
            }
        );
        return response.data;
    } catch (error) {
        console.error('Error al obtener los rubros:', error, "con id:", procedimientoId);
        throw error;
    }
  };
