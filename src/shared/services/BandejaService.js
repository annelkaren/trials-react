import axios from "api/axiosConfig";

const SORT_FIELD_MAP = {
  expediente: "expediente",
  folio: "folio",
  materia: "materia",
  tipoEntrada: "tipoEntrada",
  organoJurisdiccional: "organoJurisdiccional",
  fechaRegistro: "fechaRegistro"
}


//función de lisrar con filtros:
export const fetchEntradasConFiltros = async({
  page = 0,
  pageSize = 1,
  sortModel = [],
  filters = {},
}) => {

  const params = new URLSearchParams();

  // Paginación
  params.set("page", page);
  params.set("size", pageSize);

  // Orden (puede haber múltiples)
  if (Array.isArray(sortModel)) {
    sortModel.forEach(({ field, sort }) => {
      if (!field || !sort) return;
      const mapped = SORT_FIELD_MAP[field] || field;
      params.append("sort", `${mapped},${sort}`); // ej: estatus,asc
    });
  }

  //filtros:
  const {
    folio,
    expediente,
    materia,
    tipoEntrada,
    organoJurisdiccional,
    fechaFrom,
    fechaTo,
    key,
  } = filters || {};

  if (folio) params.set("folio", folio);
  if (expediente) params.set("expediente", expediente);
  if(materia) params.set("materia", materia);
  if(tipoEntrada) params.set("tipoEntrada", tipoEntrada);
  if(organoJurisdiccional) params.set("organoJurisdiccional", organoJurisdiccional);
  if (fechaFrom) params.set("fechaFrom", fechaFrom);
  if (fechaTo) params.set("fechaTo", fechaTo);
 
  if (key) params.set("key", key);

  const base = process.env.REACT_APP_TRIALS_API_URL || "";
  const url = `${base}/api/workflow/bandeja/entrada?${params.toString()}`;

  const { data } = await axios.get(url);

  const pageMeta = data.page || {};
  const content = Array.isArray(data.content) ? data.content : [];

  return {
    rows: content, // DataGrid requiere 'id'
    total: pageMeta.totalElements ?? 0,
    page: pageMeta.number ?? page, // 0-based
    pageSize: pageMeta.size ?? pageSize,
    totalPages:
      pageMeta.totalPages ??
      Math.ceil((pageMeta.totalElements || 0) / (pageMeta.size || pageSize)),
  };

}


// Función para obtener todas las entradas
export const fetchEntradas = async (token, page = 0, size = 10, sort = '', key = '', tipoEntrada) => {
  sort = "fechaAsignacion,desc";
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/entrada`, { 
      headers: {
        Authorization: `Bearer ${token}`,
      },
      params: {
        page,
        size,
        sort,
        key, 
        tipoEntrada
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar salas:', error);
    throw error;
  }
};



export const getDocumento = async(documentoId) =>{
 
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/digitalizacion/${documentoId}`,{
      responseType: 'arraybuffer',
     
    });

    
    return response.data;

  } catch (error) {
    console.log('Error al descargar el documento: ', error);
    
    
  }

}

export const getDocumentoByMovimiento = async(movimientoId) =>{
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/digitalizacion/movimiento/${movimientoId}`, {
      responseType: 'arraybuffer',
    });
    return response.data;
  } catch (error) {
    console.log('Error al descargar el documento: ', error);
  }
}


export const UpdateEstatus = async(token, documentoId, status) => {
  try {
     const response = await axios.patch(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/entrada/${documentoId}/status/${status}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
     );

     return response.data;
  } catch (error) {
    console.log('Error al actualizar el estado del documento: ', error);
    
  }
}


export const UpdateEstatusAnexos = async( data) => {
  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/carpeta/recepcion/`, data,
     {
     }
    );

    return response.data;
 } catch (error) {
   console.log('Error al actualizar el estado del documento: ', error);
   throw error;
  } 
}

export const fetchListaEstrado = async ( page = 0, size = 25, sort = '', searchQuery = '') => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/listaestrado`, {
      params: {
        page,           
        size,           
        sort, 
        searchQuery     
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar estrados:', error);
    throw error;
  }
};

export const obtenerAcuerdoCargado = async (documentoId) => {

  try {

      const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/acuerdos/${documentoId}`, {
          responseType: 'arraybuffer',
         
      });

      return response.data;

  } catch (error) {
      console.error("Error al obtener el oficio: ", error)
  }
}

export const autorizarRedigitalizacion = async(documentoId) => {
  try {
      const response = await axios.patch(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/entrada/redigitalizacion/${documentoId}`);

     return response.data;
  } catch (error) {
    
  }
}
