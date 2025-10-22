import axios from '../../../api/axiosConfig';

export const addPromocionSinExpediente = async (token, data) => {
    try {
          const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/promocionesSinExpedientes`, data, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data; 

    } catch (error) {
        console.error('Error al reasignar el expediente:', error);
        throw error;
    }
}

export const getSelloPromocionSinExpediente = async (token, promocionId) => {
    try {

        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/promocionesSinExpedientes/sello/${promocionId}`, {
            responseType: 'arraybuffer',
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return response.data;

    } catch (error) {
        console.error('Error al generar el sello:', error);
        throw error;
    }
};