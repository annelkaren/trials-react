import axios from 'axios';

const urlCarpeta = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documento/promocion`;

export const addPromocion = async (token, data) => {
    try {
        const response = await axios.post(urlCarpeta, data, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
        });
        return response.data;
    } catch (error) {
        console.error('Error al guardar promoción: ', error);
        throw error;
    }
};