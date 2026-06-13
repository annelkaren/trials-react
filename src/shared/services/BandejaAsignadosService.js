import axios from "@/api/axiosConfig";

/**
 * Función para obtener todos los documentos asignados
 */
export const fetchAsignados = async (
  personaId,
  page = 0,
  size = 10,
  sort = 'fechaTurnado,desc',
  key = '',
  tipoEntrada
) => {
  try {
    const response = await axios.get(
      import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/asignados`,
      {
        params: {
          page,
          size,
          sort,
          key,
          personaId,
          tipoEntrada
        },
      }
    );

    const data = response.data;

    data.content = data.content.map((item) => ({
      ...item,
      tipoEntrada:
        ["PENAL", "JUSTICIA PARA ADOLESCENTES"].includes(
          item.materia?.toUpperCase()
        ) &&
          item.tipoEntrada?.toUpperCase() === "DEMANDA"
          ? "CARPETA"
          : item.tipoEntrada,
    }));

    return data;
  } catch (error) {
    console.error('Error al obtener los documentos asignados:', error);
    throw error;
  }
};

export const fetchFiltros = async (bandeja) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/filtroBandeja`, {
      params: {
        bandeja
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al obtener los documentos asignados:', error);
    throw error;
  }
};

//Turnar
export const postTurnado = async (token, turnados, persona) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/asignados`, {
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


//Notificaciones
export const fetchNotificaciones = async (token, page = 0, size = 10, sort = '', key = '', expediente) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/asignados`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        page,
        size,
        sort,
        key
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al obtener los documentos asignados:', error);
    throw error;
  }
};


export const deleteParticipante = async (id) => {
  try {
    const response = await axios.delete(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/asignados/${id}`, {

    });

    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchSolicitarProrroga = async (data) => {
  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/solicitudesProrrogas/crear`, data, {});
    return response.data;
  } catch (error) {
    console.error('Error al actualizar el registro:', error);
    throw error;
  }
};
