import axios from "../api/axiosConfig";

export const fetchTransferencia = async (personaEntregaId) =>{
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/transferencia/${personaEntregaId}`, { 
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
    
        return response.data;
      } catch (error) {
        console.error('Error al obtener los documentos asignados:', error);
        throw error;
      }
};

export const createTransferencia = async (data) =>{
    try {
        const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/transferencia/`, data, { 
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
    
        return response.data;
      } catch (error) {
        console.error('Error al obtener los documentos asignados:', error);
        throw error;
      }
};

export const updateTransferencia = async (personaEntregaId) =>{
    try {
        const response = await axios.put(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/transferencia/`, data, { 
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
    
        return response.data;
      } catch (error) {
        console.error('Error al obtener los documentos asignados:', error);
        throw error;
      }
};

export const downloadTransferencia = async (uuid) =>{
    try {
        const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/transferencia/download/${uuid}`, { 
          headers: {
            Authorization: `Bearer ${token}`,
          }
        });
    
        return response.data;
      } catch (error) {
        console.error('Error al obtener los documentos asignados:', error);
        throw error;
      }
};