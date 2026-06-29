import axios from "@/api/axiosConfig";

const urlCentralComisarios = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/central-comisarios/oficios`;

export const getOficiosCentralComisarios = async (estadoOficio) => {
    try {
        const response = await axios.get(urlCentralComisarios, {
            params: { estadoOficio }
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener los oficios de central de comisarios:', error);
        throw error;
    }
};

export const enviarOficioCentralComisarios = async (oficioId) => {
    try {
        const response = await axios.post(`${urlCentralComisarios}/${oficioId}/enviar`);
        return response.data;
    } catch (error) {
        console.error('Error al enviar el oficio a central de comisarios:', error);
        throw error;
    }
};

export const actualizarEstadoOficioCentralComisarios = async (oficioId, personaId, nuevoEstado) => {
    try {
        const response = await axios.post(`${urlCentralComisarios}/${oficioId}/estado`, {  oficioId: oficioId, estado: nuevoEstado, personaId: personaId });
        return response.data;
    } catch (error) {
        console.error('Error al actualizar el estado del oficio en central de comisarios:', error);
        throw error;
    }
};

export const getOficiosEnviadoComisario = async ({
    page = 0,
    size = 20,
}) => {
    const response = await axios.get(
        `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/central-comisarios/oficios/enviados`,
        {
            params: {
                page,
                size,
            },
        }
    );

    return response.data;
};