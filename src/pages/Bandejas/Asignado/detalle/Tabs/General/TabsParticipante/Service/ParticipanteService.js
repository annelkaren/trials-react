import axios from "../../../../../../../../api/axiosConfig";

const urlParticipante = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/personaDetalle/create";

export const addNewParticipant = async (formData) => {
    
    try {
    const response = await axios.post(urlParticipante, formData,{ });
    return response.data;
  } catch (error) {
    console.error("Error al enviar los datos del nuevo participante:", error);
    throw error; 
  }
}

const urlGetParticipanteById = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/personaDetalle";

export const getParticipanteById = async (id) => {
    try {
    const response = await axios.get(`${urlGetParticipanteById}/${id}`, { });

    return response.data;
  } catch (error) {
    console.error("Error al obtener los datos del participante:", error);
    throw error; 
  }
}

const urlUpdateParticipante = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/personaDetalle";

export const updateParticipante = async (id, formData) => {
    try {
    const response = await axios.put(`${urlUpdateParticipante}/${id}`, formData, {    });

    return response.data;
  } catch (error) {
    console.error("Error al actualizar participante:", error);
    throw error; 
  }
}

