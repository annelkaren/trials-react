import axios from "../../../../../api/axiosConfig";

export const createDocument = async ( documentoNuevo, documentoId) => {

    try {
      
      const response = await axios.post(`${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/digitalizacion/${documentoId}`,
        documentoNuevo, {
       
      });
  
      return response.data; 
    } catch (error) {
      console.error('Error al agregar el documento: ', error);
      throw error; 
    }
  };