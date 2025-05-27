import  axios from '../../../api/axiosConfig';

const OBTENER_SOLICITUDES_PRORROGAS = process.env.REACT_APP_TRIALS_API_URL + "/api/workflow/solicitudesProrrogas/listar";
const ACTUALIZAR_ESTATUS_PRORROGAS = process.env.REACT_APP_TRIALS_API_URL + "/api/workflow/solicitudesProrrogas/estatusProrroga"

// Función para obtener los datos paginados, ordenados y filtrados
export const fetchProrrogasAll = async (token, page, pageSize, sortModel, filterModel) => {
 const params = {
    page: page,
    pageSize: pageSize,
  };

  if (sortModel.length > 0) {
    console.log("El sort model es: ", sortModel);
    params.sort = sortModel[0].field + "," + sortModel[0].sort;
  }

  filterModel.items.forEach(item => {
    
    params[`filter[${item.columnField}]`] = item.value;
    params[`filterOperator[${item.columnField}]`] = item.operatorValue;
  });

  try {
    const response = await axios.get(OBTENER_SOLICITUDES_PRORROGAS, { 
         headers: {
          Authorization: `Bearer ${token}`,
        },
        params
     });

    // *** ¡Ajuste importante aquí para coincidir con tu respuesta de Spring Boot! ***
    return {
      data: response.data.content,
      total: response.data.page.totalElements, // Obtén el total de elementos del objeto 'page'
    };
  } catch (error) {
    console.error("Error al obtener usuarios:", error);
    throw error;
  }
};


  export const fetchValidarProrroga = async (token, data) => {
      try {
          const response = await axios.put(ACTUALIZAR_ESTATUS_PRORROGAS, data, {
              headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json'
              }
          });
          return response.data;
      } catch (error) {
          console.error('Error al validar prorroga:', error);
          throw error;
      }
  };

