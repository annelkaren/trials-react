import axios from 'axios';

const urlNotificaciones = process.env.REACT_APP_TRIALS_API_URL + '/api/workflow/bandeja/notificaciones';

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