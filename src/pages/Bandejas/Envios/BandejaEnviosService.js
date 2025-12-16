import axios from "../../../api/axiosConfig";

export const fetchGetMensajeros = async () => {
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/mensajeros`, {
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar mensajeros:', error);
        throw error;
    }
}

export const fetchGetBandejaSalida = async (page = 0, size = 10, sort= '', key='') => {
    
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + '/api/workflow/bandejaEnvios/', {
            params: {
                page,
                size,
                sort,
                key
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error al obtener la bandeja de envios");
        
    }
}

export const cambioEstatusBandejaEnviados = async (body) => {
    try {
      const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandejaEnvios/`, body, { 
      });
  
      return response.data;
    } catch (error) {
      console.error('Error al cambiar estatus de items del carrito de envios:', error);
      throw error;
    }
  };

  export const digitalizarAcuseOficioOCP = async (data) => {

    try {
        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandejaEnvios/digitalizacion`, data, { });

        return response.data;
    } catch (error) {
        console.error('Error al digitalizar el documento:', error);
        throw error;
    }
};

export const obtenerAcuseDocumentoOCP = async(documentoId) =>{
 
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandejaEnvios/digitalizacion/${documentoId}`,{
        responseType: 'arraybuffer'
      });
  
      
      return response.data;
  
    } catch (error) {
      console.log('Error al descargar el documento: ', error);
      
      
    }
  
  }