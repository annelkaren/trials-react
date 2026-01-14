import axios from 'api/axiosConfig';

const url = process.env.REACT_APP_TRIALS_API_URL + `/api/core/rubro`;

export const fetchEtapasProcesales = async(idTipoJuicio) =>{
    try {
      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/etapaprocesal?IdTipoJuicio=${idTipoJuicio}`,{
       
      });
      return response.data;
    } catch (error) {
      console.log('Error al obtener las etapas procesales: ', error);
    }
};
