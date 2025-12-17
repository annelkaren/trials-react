import axios from "../../../api/axiosConfig";
const urlExhorto = process.env.REACT_APP_TRIALS_API_URL + "/api/workflow/exhorto";

export const sendExhorto = async (formData) => {
    
    try {
    const response = await axios.post(urlExhorto, formData,{
     
    });

    return response.data;
  } catch (error) {
    console.error("Error al enviar los datos del exhorto:", error);
    throw error; 
  }
};


export const getExhortoById = async (id) => {
  try {
  
    const response = await axios.get(urlExhorto+`/${id}`, {
     
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener el exhorto y editarla por ID:', error);
    throw error;
  }
};
