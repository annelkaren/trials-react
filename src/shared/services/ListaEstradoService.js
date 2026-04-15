import axios from "@/api/axiosConfig";

export const getListaEstrado = async (id) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/listaestrado/${id}`, {
          responseType: 'arraybuffer'
        });
        return response.data;
    } catch (error) {
        console.error('Error en Obtener lista de estrado: ', error);
        throw error;
    }
};
