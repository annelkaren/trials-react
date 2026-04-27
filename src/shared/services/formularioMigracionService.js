import axios from "@/api/axiosConfig";
const URL_JUZGADOS_MIGRACION = import.meta.env.REACT_APP_TRIALS_API_URL + '/api/migracion/juzgados';
const URL_BUSCAR_EXPEDIENTE = import.meta.env.REACT_APP_TRIALS_API_URL + '/api/migracion/expediente';
const URL_MIGRAR_EXPEDIENTE = import.meta.env.REACT_APP_TRIALS_API_URL + '/api/migracion/expediente/completo';

export const getJuzgadosMigracion = async () => {
    try {
        const response = await axios.get(URL_JUZGADOS_MIGRACION, {
          
            showSpinner: true
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar los conceptos:', error);
        throw error;
    }
    finally{

    }
};


export const searchExpediente = async (data) => {
    try {
        const response = await axios.get(URL_BUSCAR_EXPEDIENTE, {
           
            params: data,
            showSpinner: true
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar los conceptos:', error);
        throw error;
    }
}

export const migrarExpediente = async (data) => {
    
    try {
        const response = await axios.post(URL_MIGRAR_EXPEDIENTE, data, {
        });

        return response.data;
    } catch (error) {
        console.error("Error al intentar migrar el expediente:", error);
        throw error;
    }
}
