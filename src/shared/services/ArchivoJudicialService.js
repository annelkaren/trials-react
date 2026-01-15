import axios from "../../api/axiosConfig";

export const getAll = async (token, page = 0, size = 10, sort = '', key = '') => {
    try {
        //defaults 
        const params = new URLSearchParams();
        params.append("page", page);
        params.append("size", size);
        params.append("key", key);
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/archivojudicial`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: 
                params
            ,
        });
        return response.data;
    } catch (error) {
        console.error('Error al listar juzgados:', error);
        throw error;
    }
};