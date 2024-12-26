import axios from 'axios';

const urlNotificaciones = process.env.REACT_APP_TRIALS_API_URL + '/api/workflow/bandeja/notificaciones';

export const getDetalleNotificacion = async (token, id) => {
    try {
        const response = await axios.get(`${urlNotificaciones}/detalle/${id}`, {
          headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
          },
        });
        return response.data;
    } catch (error) {
        console.error('Error en obtener detalle de Notificacion');
        throw error;
    }
};

export const updateEstadoNotificaciones = async (token, ids, estado) => {
    try {
      const response = await axios.patch(`${urlNotificaciones}/${estado}`, ids, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      return response;
    } catch (error) {
      console.error('Error al actualizar el estatus de las notificaciones:', estado, ids);
      throw error;
    }
  };