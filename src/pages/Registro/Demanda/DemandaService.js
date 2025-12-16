import axios from "../../../api/axiosConfig";


const urlMaterias = process.env.REACT_APP_TRIALS_API_URL + `/api/core/materias`;
const urlJuicios = process.env.REACT_APP_TRIALS_API_URL + `/api/core/tipojuicio/all`;
const urlDemanda = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/demanda`;
const urlDemandaPenal = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/crear/demandaPenal`;
const urlDocumentos = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos`;
const urlStatus = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja`;
const urlPartes = process.env.REACT_APP_TRIALS_API_URL + `/api/core/tipopartes`
const urlTipoAudiencias = process.env.REACT_APP_TRIALS_API_URL + `/api/core/tipoaudiencia`
const urlJueces = process.env.REACT_APP_TRIALS_API_URL + '/api/core/personas/jueces/materia/';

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



export const getTipoParteByTipoJuicio = async (token, tipoJuicioId) => {
  try {
    const response = await axios.get(urlPartes + `/tipojuicio/${tipoJuicioId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener tipoPartes by tipo juicio:', error);
    throw error;
  }
};

export const getTipoAudiencias = async (token, materiaId) => {
  try {
    const response = await axios.get(urlTipoAudiencias + `/materia/${materiaId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener los tipos de audiencias:', error);
    throw error;
  }
};

export const getJuecesByJuzgado = async (token, materiaId) => {
  try {
    const response = await axios.get(urlJueces + materiaId, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error al obtener los tipos de audiencias:', error);
    throw error;
  }
};

export const crearDemandaPenal = async (token, data) => {
  try {
    const response = await axios.post(urlDemandaPenal, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error al agregar crear demanda:', error);
    throw error;
  }
}

export const getAllTipoJuicio = async (token) => {
  try {
    const response = await axios.get(urlJuicios, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener las juicios', error);
    throw error;
  }
}


export const addDocumento = async (token, nuevoDocumento) => {
  try {
    const response = await axios.post(urlDemanda, nuevoDocumento, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error al agregar documento:', error);
    throw error;
  }
};

export const getSello = async (token, documentoId) => {
  try {

    const response = await axios.get(urlDocumentos + `/${documentoId}/sello`, {
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar el sello:', error);
    throw error;
  }
};


export const getCaratula = async (token, documentoId) => {
  try {
    const response = await axios.get(urlDocumentos + `/${documentoId}/caratula`, {
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar la caratula:', error);
    throw error;
  }
};

export const salidaDocumento = async (token, documentoId, statusId) => {
  try {
    const response = await axios.patch(urlStatus + `/${documentoId}/status/${statusId}`, null, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response;
  } catch (error) {
    console.error('Error al cambiar estatus documento:', error);
    throw error;
  }
};

// Editar anenxos y el motivo edición

export const getDemandaById = async (token, id) => {
  try {
  
    const response = await axios.get(urlDemanda+`/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener la demanda y editarla por ID:', error);
    throw error;
  }
};

export const updateAnexos = async (token, id, anexos, motivoEdita, procedencia) => {
  try {
    const data = {
      anexos,
      motivoEdita,
      procedencia
    };
    const response = await axios.patch(`${urlDemanda}/${id}/anexos`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error al actualizar anexos:', error);
    throw error;
  }
};


const urlRegistro = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/registro`;

export const createDemandaAntigua = async (token, documentoSaveRecord, file) => {
  const formData = new FormData();
  
  formData.append('documentoSaveRecord', JSON.stringify(documentoSaveRecord));
  
  formData.append('file', file);

  try {
    const response = await axios.post(urlRegistro, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error al crear la demanda antigua:', error);
    throw error;
  }
};