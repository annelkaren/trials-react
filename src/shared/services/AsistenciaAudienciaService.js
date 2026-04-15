import axios from "@/api/axiosConfig";

export const registrarAsistencia = async (asistenciaAudienciaRecord, file) => {
  try {
    const formData = new FormData();

    formData.append(
      "registrarAsistenciaAudienciaRecord",
      JSON.stringify(asistenciaAudienciaRecord)
    );

    formData.append("file", file);

    const response = await axios.post(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audienciaasistencia/registrarasistencia`,
      formData,
      {
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error al registrar asistencia:", error);
    throw error;
  }
};

export const obtenerDocumentoAsistencia = async (personaDocumentoId, audienciaId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audienciaasistencia/documento-identificacion`,
      {
        params: {
          personaDocumentoId,
          audienciaId,
        },
        responseType: "arraybuffer",
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error al obtener documento de asistencia:", error);
    throw error;
  }
};
