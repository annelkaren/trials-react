import axios from "@/api/axiosConfig";

async function fetchNacionalidades() {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + '/api/core/nacionalidades', {    });
        return response.data;
    } catch (error) {
        console.error('Error al obtener nacionalidades:', error);
    }
}

export default fetchNacionalidades;
