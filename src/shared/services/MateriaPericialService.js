import axios from "@/api/axiosConfig";

export const fetchMateriaPericial = async () => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + '/api/core/materiapericial', {});
        return response.data;
    } catch (error) {
        console.error('Error al obtener materia pericial:', error);
    }
};
