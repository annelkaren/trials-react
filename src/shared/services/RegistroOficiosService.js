import axios from "@/api/axiosConfig";

// Función para generar un folio de un oficio y a su vez crearlo
export const generarFolio = async (data) => {
    try {
        const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/oficio`, data, {

        });

        return response.data;
    } catch (error) {
        console.error('Error al generar el folio:', error);
        throw error;
    }
};

export const obtenerDatosOficio = async (documentoId) => {

    try {

        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentoContenido/${documentoId}`, {
        });

        return response.data;

    } catch (error) {
        console.error("Error al obtener los datos del oficio: ", error)
    }
}

export const obtenerOficioCargado = async (documentoId) => {

    try {

        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/oficio/${documentoId}`, {
            responseType: 'arraybuffer',

        });

        return response.data;

    } catch (error) {
        console.error("Error al obtener el oficio: ", error)
    }
}

export const obtenerAcuseCargado = async (documentoId) => {

    try {

        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentoDetalle/digitalizar/acuse/${documentoId}`, {
            responseType: 'arraybuffer'
        });

        return response.data;

    } catch (error) {
        console.error("Error al obtener el oficio: ", error)
    }
}

export const actualizarOficio = async (data) => {
    try {
        const response = await axios.put(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentoContenido`, data, {
        });
        return response.data;
    } catch (error) {
        console.error('Error al actualizar el oficio:', error);
        throw error;
    }
};


export const publicarOficio = async (documentoId, status) => {
    try {
        const response = await axios.patch(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentoContenido/${documentoId}/status/${status}`, {}, {
        });
        return response.data;
    } catch (error) {
        console.error('Error al publicar el oficio:', error);
        throw error;
    }
};



export const cancelarOficio = async (documentoId) => {
    try {
        const response = await axios.patch(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentoContenido/${documentoId}`,
            {},
            {

            }
        );

        return response.data;
    } catch (error) {
        console.log('Error al cancelar el oficio: ', error);

    }
}


export const digitalizarAcuse = async (data) => {
   

    try {
        const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentoDetalle/digitalizar/acuse`, data, {
            headers: { "Content-Type": "multipart/form-data" }
        });

        return response.data;
    } catch (error) {
        console.error('Error al digitalizar el documento:', error);
        throw error;
    }
};

export const guardarAnexosOficio = async (data) => {
    try {
        const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/oficios/anexos`, data, {
            headers: { "Content-Type": "multipart/form-data" }
        });

        return response.data;
    } catch (error) {
        console.error('Error al guardar anexos del oficio:', error);
        throw error;
    }
};

export const obtenerAnexosOficio = async (documentoId) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/oficios/anexos/${documentoId}`);
        return response.data;
    } catch (error) {
        console.error("Error al obtener anexos del oficio: ", error);
        throw error;
    }
}

export const obtenerArchivoAnexoOficio = async (anexoId) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/oficios/anexos/file/${anexoId}`, {
            responseType: 'arraybuffer'
        });

        return response.data;
    } catch (error) {
        console.error("Error al obtener el anexo del oficio: ", error);
        throw error;
    }
}

