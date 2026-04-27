import axios from "@/api/axiosConfig";

// Función para añadir promocion
export const getReporteMovimiento = async (uuid) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/movimientos/${uuid}`, {
          responseType: 'arraybuffer'
        });
        return response.data;
    } catch (error) {
        console.error('Error en Generación de Listas de Salida: ', error);
        throw error;
    }
};

export const getTurnados = async (carpetaId) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/movimientos/turnado/${carpetaId}`, {         });
        return response.data;
    } catch (error) {
        console.error('Error al obtener movimientos: ', error);
        throw error;
    }
};
