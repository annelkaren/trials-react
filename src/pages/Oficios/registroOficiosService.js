import axios from "axios";

// Función para generar un folio de un oficio y a su vez crearlo
export const generarFolio = async (token,  data) => {
    try {
        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/oficio` , data, {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        });
        
        return response.data; 
    } catch (error) {
        console.error('Error al agregar materia:', error);
        throw error;
    }
};
