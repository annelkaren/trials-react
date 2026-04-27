import axios from "@/api/axiosConfig";

const url = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/procedimiento`;

  export const fetchProcedimientosByTipoJuicio = async (tipoJuicioId) => {
    try {
        const response = await axios.get(
            `${url}/${tipoJuicioId}`, 
            {
               
            }
        );
        return response.data;
    } catch (error) {
        console.error('Error al obtener los tipos de procedimiento:', error, "id:", tipoJuicioId);
        throw error;
    }
  };
