import axios from "@/api/axiosConfig";

async function fetchPaises() {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + '/api/core/paises', { });
        return response.data;
    } catch (error) {
        console.error('Error al obtener paises:', error);
    }
}

export default fetchPaises;
