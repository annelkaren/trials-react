import axios from "../../../../../../api/axiosConfig";

export const fetchRubrosAutoComplete = async (page = 0, size = 10, carpetaId, nombre = '') => {
  
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/acuerdorubros/autocomplete/${carpetaId}`, {
        params: {
          page,
          size,
          nombre
        },
      });
  
      return response.data;
    } catch (error) {
      console.error('Error al listar Instituciones:', error);
      throw error;
    }
  };

  export const fetchEtapasProcesaes = async(idTipoJuicio, idProcedimiento=0) =>{
 
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/etapaprocesal?IdTipoJuicio=${idTipoJuicio}`,{
      
      });
  
      
      return response.data;
  
    } catch (error) {
      console.log('Error al descargar el documento: ', error);
      
      
    }
  
  }

  
  export const fetchTipoAcuerdos = async(carpetaId) =>{
 
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/tipoacuerdo/${carpetaId}`,{
      });
  
      
      return response.data;
  
    } catch (error) {
      console.log('Error al descargar el documento: ', error);
      
      
    }
  
  }

  export const fetchPromocionesCarpeta = async(idCarpeta, documentoId, tipoDocumento) =>{

    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/obtenerPromociones/${idCarpeta}/${documentoId}/${tipoDocumento}`,{  });
  
      return response.data;
  
    } catch (error) {
      console.log('Error al descargar el documento: ', error);
      
      
    }
  
  }

  export const fetchGetAcuerdo = async(documentoId) =>{
 
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/obtenerAcuerdo/${documentoId}`,{ });
  
      return response.data;
  
    } catch (error) {
      console.log('Error al obtener el documento: ', error);
      
    }
  
  }

export const crearAcuerdo = async (token, acuerdoData) => {
  try {
      const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL +'/api/workflow/documentos/crearAcuerdo', acuerdoData, {
          headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
          }
      });
      return response.data;
  } catch (error) {
      console.error('Error al crear el acuerdo:', error);
      throw error;
  }
};

//cambiarURL
export const crearSentencia = async ( sentenciaData) => {
  try {
      const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL +'/api/workflow/documentos/crearSentencia', sentenciaData, {
        
      });
      return response.data;
  } catch (error) {
      console.error('Error al crear la sentencia:', error);
      throw error;
  }
};



export const fetchActualizarAcuerdo = async (token, data) => {
  try {
      const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/actualizarAcuerdo`, data, {
          headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
          },

      });
      return response.data;
  } catch (error) {
      console.error('Error al actualizar el registro:', error);
      throw error;
  }
};


export const fetchActualizarSentencia = async (data) => {
  try {
      const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/actualizarSentencia`, data, {
      });
      return response.data;
  } catch (error) {
      console.error('Error al actualizar el registro:', error);
      throw error;
  }
};



export const fetchPublicarAcuerdo = async (token, acuerdoData) => {
  try {
      const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL +'/api/workflow/documentos/publicarAcuerdo', acuerdoData, {
          headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
          }
      });
      return response.data;
  } catch (error) {
      console.error('Error al publicar el acuerdo:', error);
      throw error;
  }
};

export const fetchPublicarSentencia = async ( acuerdoData) => {
  try {
      const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL +'/api/workflow/documentos/publicarSentencia', acuerdoData, { });
      return response.data;
  } catch (error) {
      console.error('Error al publicar el acuerdo:', error);
      throw error;
  }
};


export const fetchGetAcuerdos = async ( page = 0, size = 10, carpetaId, key) => {
  
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/obtenerAcuerdos/${carpetaId}`, {
     
      params: {
        page,
        size,
        key
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al obtener los Acuerdos:', error);
    throw error;
  }
};

export const fetchTipoPartesAcuerdo = async(carpetaId, tipoParte) =>{
 
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/obtenerTipoPartesAcuerdo/${carpetaId}/${tipoParte}`,{
      
    });

    
    return response.data;

  } catch (error) {
    console.log('Error al obtener el tipo parte: ', error);
    
    
  }

}

export const fetchPromocionesAcuerdo = async(acuerdoId) =>{
 
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/acuerdos/${acuerdoId}/promociones`,{
     
    });

    
    return response.data;

  } catch (error) {
    console.log('Error al descargar el documento: ', error);
    
    
  }

}

export const enviarNotificaciones = async (data) => {
  try {
      const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL +'/api/workflow/documentos/enviarNotificacion', data, {  });
      return response.data;
  } catch (error) {
      console.error('Error al  el acuerdo:', error);
      throw error;
  }
};

export const fetchNotificacionesAcuerdo = async ( idNotificacion, page = 0, size = 10) => {
  try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/acuerdo/notificaciones/${idNotificacion}`, {
          params: {
              page,
              size
          },
      });

      return response.data;
  } catch (error) {
      console.error('Error al obtener las notificaciones de acuerdo:', error);
      throw error;
  }
};


export const fetchTempletes = async () => {
  try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/templates/`, {
        
      });

      return response.data;
  } catch (error) {
      console.error('Error al obtener los Templetes:', error);
      throw error;
  }
};


export const fetchGuardarTempletes = async (newTemplateData) => {
  try {
    const response = await axios.post(
      process.env.REACT_APP_TRIALS_API_URL + `/api/core/templates/create`,
      newTemplateData,  // Enviar los datos como cuerpo de la solicitud
      {
       
      }
    );
    
    return response.data; 
  } catch (error) {
    console.error('Error al guardar los Templetes:', error);
    throw error; 
  }
};

