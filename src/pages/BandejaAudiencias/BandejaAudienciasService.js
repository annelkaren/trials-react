import axios from 'axios';


export const getTipoAudiencias = async(token, documentoId) =>{
 
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/tipoaudiencia/autocomplete/${documentoId}`,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      
      return response.data;
  
    } catch (error) {
      console.log('Error al obtener los tipos de audiencias del documento: ', error);
      
      
    }
  
  }
  