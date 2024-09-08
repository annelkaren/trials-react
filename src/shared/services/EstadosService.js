import axios from 'axios';

export const fetchEstados = async (token) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/rest/api/core/estados`, {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        });

        return response.data.data;
    } catch (error) {
        console.error('Error al listar de estados:', error);
        throw error;
    }
};

export const fetchMunicipiosByEstadoId = async (token, id) => {
    try {
        const response = await axios.get( `${process.env.REACT_APP_TRIALS_API_URL}/rest/api/core/estados/${id}/municipios`, {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        });

        return response.data.data;
    } catch (error) {
        console.error('Error al listar de municipios:', error);
        throw error;
    }
};