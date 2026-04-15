import axios from "@/api/axiosConfig";

export const fetchComentariosByPersonaDocumento = async (personaDocumentoId, page = 0, size = 20) => {
  try {
    const response = await axios.get(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/comentariosasistentes/comentariopersona/${personaDocumentoId}`,
      {
        params: {
          page,
          size,
        },
      }
    );
    const sortedComentarios = response.data.content.sort((a, b) => a.id - b.id);

    return { ...response.data, content: sortedComentarios };
  } catch (error) {
    console.error("Error al obtener los comentarios de la persona:", error);
    throw error;
  }
};

export const createComentario = async (comentarioData) => {
    try {
      const response = await axios.post(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/comentariosasistentes`,
        comentarioData, {}
      );
      return response.data;
    } catch (error) {
      console.error("Error al crear el comentario:", error);
      throw error;
    }
  };

export const updateComentario = async (comentarioId, comentarioData) => {
    try {
      const response = await axios.patch(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/comentariosasistentes/${comentarioId}`,
        comentarioData,
        {
      
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error al actualizar el comentario:", error);
      throw error;
    }
  };
  
