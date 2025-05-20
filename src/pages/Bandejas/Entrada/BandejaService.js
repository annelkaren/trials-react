import axios from "../../../api/axiosConfig";
// Función para obtener todas las entradas
export const fetchEntradas = async (token, page = 0, size = 10, sort = '', key = '') => {
  sort = "fechaAsignacion,desc";
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/entrada`, { 
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        page,
        size,
        sort,
        key
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar salas:', error);
    throw error;
  }
};

export const fetchEntradasPrueba = async (token, page = 0, size = 10, sort = '', key = '') => {
  
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/entrada`, { 
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        page,
        size,
        sort,
        key
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar salas:', error);
    throw error;
  }
};


export const getDocumento = async(token, documentoId) =>{
 
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/digitalizacion/${documentoId}`,{
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    
    return response.data;

  } catch (error) {
    console.log('Error al descargar el documento: ', error);
    
    
  }

}

export const UpdateEstatus = async(token, documentoId, status) => {
  try {
     const response = await axios.patch(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/entrada/${documentoId}/status/${status}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
     );

     return response.data;
  } catch (error) {
    console.log('Error al actualizar el estado del documento: ', error);
    
  }
}


export const UpdateEstatusAnexos = async(token, data) => {
  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/carpeta/recepcion/`, data,
     {
       headers: {
         Authorization: `Bearer ${token}`,
         'Content-Type': 'application/json',
       }
     }
    );

    return response.data;
 } catch (error) {
   console.log('Error al actualizar el estado del documento: ', error);
   throw error;
  } 
}

export const fetchListaEstrado = async (token, page = 0, size = 25, sort = '', searchQuery = '') => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/listaestrado`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        page,           
        size,           
        sort, 
        searchQuery     
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar estrados:', error);
    throw error;
  }
};

export const obtenerAcuerdoCargado = async (token, documentoId, tamanio) => {

  try {

      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/acuerdos/${documentoId}`, {
          responseType: 'arraybuffer',
          headers: {
              Authorization: `Bearer ${token}`,
          }
      });

      return response.data;

  } catch (error) {
      console.error("Error al obtener el oficio: ", error)
  }
}

