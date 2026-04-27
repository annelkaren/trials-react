import  axios from '../../api/axiosConfig';

const OBTENER_SOLICITUDES_PRORROGAS = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/solicitudesProrrogas/listar";
const ACTUALIZAR_ESTATUS_PRORROGAS = import.meta.env.REACT_APP_TRIALS_API_URL + "/api/workflow/solicitudesProrrogas/estatusProrroga"

// Función para obtener los datos paginados, ordenados y filtrados
export const fetchProrrogasAll = async ( page = 0, size = 10, sort = '', key = '') => {
  try {
    const response = await axios.get(OBTENER_SOLICITUDES_PRORROGAS, { 
     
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


  export const fetchValidarProrroga = async (data) => {
      try {
          const response = await axios.put(ACTUALIZAR_ESTATUS_PRORROGAS, data, {  });
          return response.data;
      } catch (error) {
          console.error('Error al validar prorroga:', error);
          throw error;
      }
  };

