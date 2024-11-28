// import axios from "axios";
import axios from "../../../../../api/axiosConfig";

const urlParticipante = process.env.REACT_APP_TRIALS_API_URL + "/api/workflow/personaDetalle/create";

export const addNewParticipant = async (token, formData) => {
    
    try {
    const response = await axios.post(urlParticipante, formData,{
      headers: {
        Authorization: `Bearer ${token}`, 
        'Content-Type': 'application/json',
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error al enviar los datos del nuevo participante:", error);
    throw error; 
  }
}