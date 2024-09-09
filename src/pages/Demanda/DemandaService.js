import axios from 'axios';

const urlMaterias = 'http://localhost:8888/api/core/materias';
const urlJuicios = 'http://localhost:8888/api/core/tipojuicio';
const urlDemanda = 'http://localhost:8888/api/core/documentos'

export const  getAllMaterias = async (token) => {
  try {
    const response = await axios.get(urlMaterias, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    console.log(response.data); 
    return response.data;
  } catch (error) {
    console.error('Error al obtener las materias:', error);
    throw error;
  }
};

export const getAllTipoJuicio = async (token) => {
  try {
    const response = await axios.get( urlJuicios, {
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
    console.log("estes es el token" + token)
    const response = await axios.post('http://localhost:8888/api/core/documentos', nuevoDocumento, {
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
