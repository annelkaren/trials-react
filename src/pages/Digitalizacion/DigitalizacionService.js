import axios from 'axios';

export const createDocument = async (token, documentoNuevo) => {
    console.log("EL TOKEN ES: ", token);
    
    try {
      
      const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/digitalizacion`,
        documentoNuevo, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
      });
  
      return response.data; 
    } catch (error) {
      console.error('Error al agregar el documento: ', error);
      throw error; 
    }
  };