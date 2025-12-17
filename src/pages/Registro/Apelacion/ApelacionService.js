import axios from "../../../api/axiosConfig";

const urlApelacion = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/apelacion`;

export const createApelacion = async (apelacionData) => {
    try {
        const response = await axios.post(urlApelacion, apelacionData, {
           
        });
        return response.data;
    } catch (error) {
        console.error('Error al crear la apelación:', error);
        throw error;
    }
};
