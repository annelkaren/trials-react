import axios from "axios";

export const findAll = async (token, page = 0, size = 25, sort = '', key = '') => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/notificaciones`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                page,
                size,
                sort,
                key
            },
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar los registros:', error);
        throw error;
    }
};