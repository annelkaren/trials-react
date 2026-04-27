import axios from "@/api/axiosConfig";

export const fetchIdentificaciones = async () => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + '/api/core/documentoidentificacion');
        return response.data;
    } catch (error) {
        console.error('Error al obtener los docuemntos de identificaión:', error);
    }
}

export default fetchIdentificaciones;
