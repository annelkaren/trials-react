import axios from "../../../api/axiosConfig";
const URL_JUZGADOS_MIGRACION = process.env.REACT_APP_TRIALS_API_URL + '/api/migracion/juzgados';
const URL_BUSCAR_EXPEDIENTE = process.env.REACT_APP_TRIALS_API_URL + '/api/migracion/expediente';
const URL_MIGRAR_EXPEDIENTE = process.env.REACT_APP_TRIALS_API_URL + '/api/migracion/expediente/completo';

export const getJuzgadosMigracion = async (token) => {
    try {
        const response = await axios.get(URL_JUZGADOS_MIGRACION, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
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


export const searchExpediente = async (token, data) => {
    try {
        const response = await axios.get(URL_BUSCAR_EXPEDIENTE, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            params: data,
            showSpinner: true
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar los conceptos:', error);
        throw error;
    }
}

export const migrarExpediente = async (token, data) => {
    
    try {
        const response = await axios.post(URL_MIGRAR_EXPEDIENTE, data, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        return response.data;
    } catch (error) {
        console.error("Error al intentar migrar el expediente:", error);
        throw error;
    }
}
