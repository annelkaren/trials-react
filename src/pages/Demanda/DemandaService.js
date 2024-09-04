import axios from 'axios';

const urlMaterias = 'http://localhost:8888/api/core/materias';
const urlJuicios = 'http://localhost:8888/api/core/tipojuicio';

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
    // console.table( response.data); 
    return response.data;
  } catch (error) {
    console.error('Error al obtener las juicios', error);
    throw error;
  }
}