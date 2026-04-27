import axios from "@/api/axiosConfig";

const urlGetBandejaDevueltos = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/bandeja/devueltos/ocp";
const urlPostDevueltos = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/devolver/bandejas";

export const fetchListBandejaDevueltos = async (page = 0, size = 10, sort = '', key = '') => {
    try {
      const response = await axios.get(urlGetBandejaDevueltos, { 
      
        params: {
          page,
          size,
          sort,
          key
        },
      });
  
      return response.data;
    } catch (error) {
      console.error('Error al listar bandeja devueltos:', error);
      throw error;
    }
  };


  export const fetchDevolverABandeja = async (data) => {
      try {
          const response = await axios.post(urlPostDevueltos, data, {});
          return response.data;
      } catch (error) {
          console.error('Error al realizar la devolución:', error);
          throw error;
      }
  };
  
