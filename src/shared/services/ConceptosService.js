import axios from "@/api/axiosConfig";

export const getAllConceptos = async (carpetaId) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/conceptos/carpetaId/${carpetaId}`, {});

        return response.data;
    } catch (error) {
        console.error('Error al listar los conceptos:', error);
        throw error;
    }
};
