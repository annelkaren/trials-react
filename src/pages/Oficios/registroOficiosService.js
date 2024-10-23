import axios from "axios";

// Función para generar un folio de un oficio y a su vez crearlo
export const generarFolio = async (token,  data) => {
    try {
        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/oficio` , data, {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        });
        
        return response.data; 
    } catch (error) {
        console.error('Error al generar el folio:', error);
        throw error;
    }
};

export const obtenerDatosOficio = async (token, documentoId) => {
    
    try {
        
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/oficio/digitalizacion/${documentoId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            }
        });

        return response.data;

    } catch (error) {
        console.error("Error al obtener los datos del oficio: ", error)
    }
}

export const actualizarOficio = async (token, data) => {
    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/oficio/digitalizacion`, data, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },

        });
        return response.data;
    } catch (error) {
        console.error('Error al actualizar el oficio:', error);
        throw error;
    }
};

export const cancelarOficio = async(token, documentoId) => {
    try {
       const response = await axios.patch(process.env.REACT_APP_TRIALS_API_URL +  `/api/workflow/oficio/digitalizacion/${documentoId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          }
        }
       );
  
       return response.data;
    } catch (error) {
      console.log('Error al cancelar el oficio: ', error);
      
    }
  }

