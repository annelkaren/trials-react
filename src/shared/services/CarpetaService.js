import axios from 'axios';

const urlCarpeta = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/carpeta`;

export const fetchCarpetaActorDemandado = async (token, data) => {
    try {
        const response = await axios.get(urlCarpeta, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                params: data
        });
        return response.data;
    } catch (error) {
        console.error('Error al encontrar la carpeta:', error);
        throw error;
    }
};