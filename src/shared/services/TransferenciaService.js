import axios from "@/api/axiosConfig";

export const fetchTransferencia = async () =>{
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/transferencias/registro`, { 
         
        });
    
        return response.data;
      } catch (error) {
        console.error('Error al obtener los documentos asignados:', error);
        throw error;
      }
};

export const createTransferencia = async (token, data) =>{
    try {
        const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/transferencias/`, data, { 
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

export const updateTransferencia = async (data, id) =>{
    try {
        const response = await axios.put(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/transferencias/${id}`, data, { 
          
        });
    
        return response.data;
      } catch (error) {
        console.error('Error al obtener los documentos asignados:', error);
        throw error;
      }
};

export const downloadTransferencia = async (uuid) =>{
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/transferencias/download/${uuid}`, { 
         
        });
    
        return response.blob;
      } catch (error) {
        console.error('Error al obtener los documentos asignados:', error);
        throw error;
      }
};
