import axios from '../../../api/axiosConfig';

export const addPromocionSinExpediente = async (token, data) => {
    try {
          const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/reasignacionExpediente`, data, {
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