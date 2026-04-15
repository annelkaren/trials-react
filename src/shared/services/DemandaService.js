import axios from "@/api/axiosConfig";

const urlMaterias = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/materias`;
const urlJuicios = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/tipojuicio/all`;
const urlDemanda = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/demanda`;
const urlDemandaPenal = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/crear/demandaPenal`;
const urlDocumentos = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos`;
const urlStatus = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja`;
const urlPartes = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/tipopartes`
const urlTipoAudiencias = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/tipoaudiencia`
const urlJueces = import.meta.env.REACT_APP_TRIALS_API_URL + '/api/core/personas/jueces/materia/';

export const getAllMaterias = async (token) => {
  try {
    const response = await axios.get(urlMaterias, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener las materias:', error);
    throw error;
  }
};



export const getTipoParteByTipoJuicio = async (tipoJuicioId) => {
  try {
    const response = await axios.get(urlPartes + `/tipojuicio/${tipoJuicioId}`, {
     
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener tipoPartes by tipo juicio:', error);
    throw error;
  }
};

export const getTipoAudiencias = async (materiaId) => {
  try {
    const response = await axios.get(urlTipoAudiencias + `/materia/${materiaId}`, {
     
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener los tipos de audiencias:', error);
    throw error;
  }
};

export const getJuecesByJuzgado = async ( materiaId) => {
  try {
    const response = await axios.get(urlJueces + materiaId, {
     
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener los tipos de audiencias:', error);
    throw error;
  }
};

export const crearDemandaPenal = async (data) => {
  try {
    const response = await axios.post(urlDemandaPenal, data, {
     
    });
    return response.data;
  } catch (error) {
    console.error('Error al agregar crear demanda:', error);
    throw error;
  }
}

export const getAllTipoJuicio = async () => {
  try {
    const response = await axios.get(urlJuicios, {
     
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener las juicios', error);
    throw error;
  }
}


export const addDocumento = async (nuevoDocumento) => {
  try {
    const response = await axios.post(urlDemanda, nuevoDocumento, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al agregar documento:', error);
    throw error;
  }
};

export const getSello = async (documentoId) => {
  try {

    const response = await axios.get(urlDocumentos + `/${documentoId}/sello`, {
      responseType: 'arraybuffer',
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar el sello:', error);
    throw error;
  }
};

export const getSelloFromCarpetaId = async (carpetaId, tipoEntrada) => {
  try {

    const response = await axios.get(urlDocumentos + `/carpeta/${carpetaId}/tipoEntrada/${tipoEntrada}/sello`, {
      responseType: 'arraybuffer',
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar el sello:', error);
    throw error;
  }
};


export const getCaratula = async (documentoId) => {
  try {
    const response = await axios.get(urlDocumentos + `/${documentoId}/caratula`, {
      responseType: 'arraybuffer'
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar la caratula:', error);
    throw error;
  }
};

export const salidaDocumento = async (documentoId, statusId) => {
  try {
    const response = await axios.patch(urlStatus + `/${documentoId}/status/${statusId}`, null, {
      
    });
    return response;
  } catch (error) {
    console.error('Error al cambiar estatus documento:', error);
    throw error;
  }
};

// Editar anenxos y el motivo edición

export const getDemandaById = async (id) => {
  try {
  
    const response = await axios.get(urlDemanda+`/${id}`, {
      
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener la demanda y editarla por ID:', error);
    throw error;
  }
};

export const updateAnexos = async (id, anexos, motivoEdita, procedencia) => {
  try {
    const data = {
      anexos,
      motivoEdita,
      procedencia
    };
    const response = await axios.patch(`${urlDemanda}/${id}/anexos`, data, {
     
    });
    return response.data;
  } catch (error) {
    console.error('Error al actualizar anexos:', error);
    throw error;
  }
};


const urlRegistro = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/registro`;

export const createDemandaAntigua = async (documentoSaveRecord, file) => {
  const formData = new FormData();
  
  formData.append('documentoSaveRecord', JSON.stringify(documentoSaveRecord));
  
  formData.append('file', file);

  try {
    const response = await axios.post(urlRegistro, formData, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al crear la demanda antigua:', error);
    throw error;
  }
};
