import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";

const base = import.meta.env.REACT_APP_TRIALS_API_URL;

export const getEtiquetas = async (tipoJuicioId) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/etiquetas/${tipoJuicioId}`, {});
        if (!response.data) {
            throw new Error('No se encontraron jueces');
        }
        return response.data;
    } catch (error) {
        console.error('Error al obtener jueces de la materia penal');
        throw error;
    }
};