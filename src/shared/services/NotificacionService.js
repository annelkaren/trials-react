import axios from "@/api/axiosConfig";

const urlNotificaciones = import.meta.env.REACT_APP_TRIALS_API_URL + '/api/workflow/bandeja/notificaciones';

export const getDetalleNotificacion = async (id) => {
    try {
        const response = await axios.get(`${urlNotificaciones}/detalle/${id}`, {    });
        return response.data;
    } catch (error) {
        console.error('Error en obtener detalle de Notificacion');
        throw error;
    }
};

export const updateEstadoNotificaciones = async (ids, estado) => {
    try {
      const response = await axios.patch(`${urlNotificaciones}/${estado}`, ids, {
      });
      return response;
    } catch (error) {
      console.error('Error al actualizar el estatus de las notificaciones:', estado, ids);
      throw error;
    }
  };

  export const updateEstadoDomicilio = async (crearActa, file) => {
    try {
      const formData = new FormData();
      formData.append('notificacionActaJson', JSON.stringify(crearActa));
  console.log(formData);
      if (file) {
        formData.append('file', file);
      } else {
        formData.append('file', null);
      }
  
      const response = await axios.post(
        `${urlNotificaciones}`,
        formData,
        {
         
        }
      );
  
      return response.data;
    } catch (error) {
      console.error('Error al crear la audiencia prueba', error);
      throw error;
    }
  };

  export const fetchDocumentoActa = async (notificacionId) => {
    try {
      const response = await axios.get(`${urlNotificaciones}/${notificacionId}/file`, {
        responseType: 'arraybuffer'
      });
      return response.data;
  
    } catch (error) {
      console.error('Error al generar el Prueva:', error);
      throw error;
    }
  };

  
//End points de bandeja notificacion:

export const findAll = async (page = 0, size = 25, sort = '', tipo = '', estado = '') => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/notificaciones`, {
            params: {
                page,
                size,
                sort,
                tipo,
                estado
            },
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar los registros:', error);
        throw error;
    }
};

export const addNota = async (notaResponse) => {

    try {
        const response = await axios.post(
            import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/notificaciones/createNota`,
            notaResponse,
            { }
        );

        return response.data;
    } catch (error) {
        console.error('Error al agregar la nota:', error);
        throw error;
    }
};

export const createLista = async (listaResponse) => {
    try {
        const response = await axios.post(
            import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/notificaciones/createLista`,
            listaResponse,
            {
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error al agregar la lista:', error);
        throw error;
    }
};

export const getNotificacionesTurnado = async (carpetaIds) => {
    console.log(carpetaIds);
    try {
        const response = await axios.get(
            import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/notificaciones/detalle/turnado`,
            {
                params: {
                    carpetaIds: carpetaIds.join(",")
                },
            }
        );
        return response.data;
    } catch (error) {
        console.error('Error al obtener las notificaciones turnado:', error);
        throw error;
    }
};

export const getReporteLista = async () => {
  try {

    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/notificaciones/reporteListaExpedientes", {
      responseType: 'arraybuffer'
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar el listado:', error);
    throw error;
  }
};
