import axios from 'axios';

const urlMaterias = process.env.REACT_APP_TRIALS_API_URL + `/api/core/materias`;
const urlJuicios = process.env.REACT_APP_TRIALS_API_URL + `/api/core/tipojuicio`;
const urlDemanda = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/demanda`;
const urlSello = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos`;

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

    const response = await axios.get(urlSello + `/${documentoId}/sello`, {
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    //console.log(response.data);
    return response.data;

  } catch (error) {
    console.error('Error al generar el sello:', error);
    throw error;
  }
};