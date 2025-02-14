import axios from "../../api/axiosConfig";

export const fetchGetMensajeros = async (token) => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/mensajeros`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar mensajeros:', error);
        throw error;
    }
}

export const fetchGetBandejaSalida = async (token, page = 0, size = 10, sort= '', key='') => {
    try {
        const params = new URLSearchParams();
        params.append("sort", encodeURI('estatus'));
        params.append("page", page);
        params.append("size", size);
        params.append("key", key);

        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + '/api/workflow/bandejaEnvios', {
            headers: {
                Authorization: `Bearer ${token}`
            },
            params: params,
        });

        return response.data;
    } catch (error) {
        console.error("Error al obtener la bandeja de envios");
        
    }
}