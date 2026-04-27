import axios from "@/api/axiosConfig";

export const fetchEstados = async () => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/estados`, {});

        return response.data;
    } catch (error) {
        console.error('Error al listar de estados:', error);
        throw error;
    }
};

export const fetchMunicipiosByEstadoId = async (id) => {
    try {
        const response = await axios.get( `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/core/estados/${id}/municipios`, { });

        return response.data;
    } catch (error) {
        console.error('Error al listar de municipios:', error);
        throw error;
    }
};
