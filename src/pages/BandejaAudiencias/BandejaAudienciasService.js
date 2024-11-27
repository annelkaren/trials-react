import axios from 'axios';


export const getTipoAudiencias = async(token) =>{
 
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/tipoaudiencia`,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      
      return response.data.content;
  
    } catch (error) {
      console.log('Error al obtener los tipos de audiencias del documento: ', error);

    }
  
  }

  export const getSalasAll = async(token) =>{
 
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/salas/allByJuzgado`,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      
      return response.data;
  
    } catch (error) {
      console.log('Error al obtener las salas: ', error);

      
    }
  
  }
  