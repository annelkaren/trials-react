import axios from "@/api/axiosConfig";

export const fetchDistritos = async () => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/distritos`, {
            
        });

        return response.data.content;
    } catch (error) {
        console.error('Error al listar distritos:', error);
        throw error;
    }
};
