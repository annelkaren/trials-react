import axios from "@/api/axiosConfig";

const API_URL = import.meta.env.REACT_APP_TRIALS_API_URL || "";

export const createDocument = async (documentoNuevo, documentoId) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/workflow/documentos/digitalizacion/${documentoId}`,
      documentoNuevo,
      {}
    );

    return response.data;
  } catch (error) {
    console.error("Error al agregar el documento: ", error);
    throw error;
  }
};
