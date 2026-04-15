import axios from "@/api/axiosConfig";

export const fetchReasignarExpediente = async (data) => {
    try {

        const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/reasignacionExpediente`, data, {
           
        });

        console.log(response);
        
        return response.data; 
    } catch (error) {   
        console.error('Error al reasignar el expediente:', error);
        throw error;
    }
}

export const fetchReactivacionExpediente = async (carpetaId) => {
    try {
      const response = await axios.patch(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/reactivacionExpediente/${carpetaId}`, null, {
      
      });
      return response;
    } catch (error) {
      console.error('Error al cambiar reactivar el expediente:', error);
      throw error;
    }
  };
