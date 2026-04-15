import axios from "@/api/axiosConfig";


export const getTipoAudiencias = async() =>{
 
    try {
      const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/tipoaudiencia`,{});
      return response.data.content;
  
    } catch (error) {
      console.log('Error al obtener los tipos de audiencias del documento: ', error);

    }
  
  }

  export const getSalasAll = async() =>{
 
    try {
      const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/salas/allByJuzgado`,{  });
      return response.data;
  
    } catch (error) {
      console.log('Error al obtener las salas: ', error);

      
    }
  
  }

  export const createAudiencia = async(data) => {
    try {
      const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/audiencias/crearAudiencias", data, { });
      return response.data;
  } catch (error) {
      console.error('Error al crear la audiencia:', error);
      throw error;
  }
  }

  export const reprogramarAudiencia = async (data) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/bandeja/audienciasgenerales/reprogramar`, data, {
      });
      return response.data;
    } catch (error) {
      console.error('Error al reprogramar la audiencia:', error);
      throw error;
    }
  };

  export const getAgendaSala = async (salaId) => {
    
    try {
      const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/audiencias/getAgenda/${salaId}`,{});

      return response.data;
  
    } catch (error) {
      console.log('Error al obtener la agenda: ', error);

      
    }
  };

  export const validateDisponibilidadSala = async (salaId, fecha, hora, duracion) => {
    
    try {
      const requestData = {
        salaId,
        fecha,
        hora,
        duracion,
      };

      const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/audiencias/validarDisponibilidad`,
        requestData,
        {

      });

      return response.data;
  
    } catch (error) {
       if (error.response) {
        if (error.response.status === 400) {
            console.error('Error 400 - Audiencia en conflicto: ', error.response.data);
            return { error: 'Audiencia en conflicto', details: error.response.data };
        }
        console.error('Error al validar la disponibilidad: ', error.response);
        return { error: 'Hubo un problema al validar la disponibilidad de la sala' };
    } else if (error.request) {
        console.error('No se recibió respuesta del servidor: ', error.request);
        return { error: 'No se pudo contactar al servidor' };
    } else {
        console.error('Error en la configuración de la solicitud: ', error.message);
        return { error: 'Error en la configuración de la solicitud' };
    }     
    }
  };

  export const checkDiaInhabil = async (fecha, juzgadoId) => {
    try {
      const response = await axios.get(
        `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias/getDiaInhabil`,
        {
          params: {
            fecha: fecha,
            juzgadoId : juzgadoId,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error al verificar si el día es inhabil:', error);
      throw error;  
    }
  };

  
