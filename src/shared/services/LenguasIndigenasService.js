import axios from 'axios';

async function fetchLenguasIndigenas() {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + '/api/core/lenguasindigenas', {    });
        return response.data;
    } catch (error) {
        console.error('Error al obtener lenguas indigenas:', error);
    }
}

export default fetchLenguasIndigenas;