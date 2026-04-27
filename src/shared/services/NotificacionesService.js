import axios from "@/api/axiosConfig";

const urlGetCorreo = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/personasdocumentos/correo";
export const getCorreoByPersonaDocumentoId = async (id) => {
    try {
    const response = await axios.get(`${urlGetCorreo}/${id}`, { });

    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      const errorMessage = error.response.data.detail || "Error desconocido";
      if (errorMessage === "No hay correo disponible") {
        throw new Error("No se encontró un correo valido, ingresa uno nuevo");
      }
    }
    throw error;
  }
}

const urlGetNotificacion = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/personaDetalle/tipo-notificacion";
export const getTipoNotificacion = async () => {
    try {
    const response = await axios.get(`${urlGetNotificacion}`, { });

    return response.data;
  } catch (error) {
    console.error("Error al obtener los tipos de Notificación", error);
    throw error; 
  }
}

const urlGetDomicilio = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/personasdocumentos/domicilio";

export const getDomicilioByPersonaDocumentoId = async (id) => {
    try {
      const response = await axios.get(`${urlGetDomicilio}/${id}`, {});
      return response.data;
    } catch (error) {
      if (error.response && error.response.status === 404) {
        const errorMessage = error.response.data.detail || 'Error desconocido';
        if (errorMessage === "No hay domicilio disponible para la persona") {
          throw new Error('No se encontró un domicilio para esa persona. Por favor, ingrese uno nuevo.');
        }
      }
      throw error;
    }
};

const urlCreateNotificacion = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/notificaciones/create";

export const createNotificacion = async (formData) => {
  try {
    const response = await axios.post(`${urlCreateNotificacion}`, formData, {});
    return response.data;
  } catch (error) {
    console.error("Error al crear la notificación: ", error);
    throw error;
  }
};
