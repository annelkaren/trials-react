
import axios from "@/api/axiosConfig";


const urlPruebaGeneradorQR = import.meta.env.REACT_APP_TRIALS_API_URL +  '/api/workflow/generarQR/';
const urlQrPorCasilla = import.meta.env.REACT_APP_TRIALS_API_URL +  '/api/workflow/generarQR/porCasilla/';

export const getQRPrueba = async (expMin, expMax, year) => {
    try {
      const response = await axios.get(urlPruebaGeneradorQR + `${expMin}/${expMax}/${year}`, {
        responseType: 'arraybuffer',
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener el reporte:', error);
      throw error;
    }
  };

  export const getQrPorCasilla = async (expediente, year, casilla) => {
    try {
      const response = await axios.get(urlQrPorCasilla + `${expediente}/${year}/${casilla}`, {
        responseType: 'arraybuffer'
      });
      return response.data;
    } catch (error) {
      console.error('Error al obtener el reporte:', error);
      throw error;
    }
  };
