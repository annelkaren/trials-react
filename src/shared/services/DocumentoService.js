import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";
import { buildDateRangeFromGridItem } from "@/shared/utils/gridDateFilterUtils";

const urlCarpeta = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documento/promocion`;
const urlDemanda = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/demanda`;
const urlExhortoSalida = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/exhorto/salida`;
const urlGetAmparo = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/amparo`;
const urlUpdateAmparo = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/amparo/update`;
const urlRegistrarOficioSinExpediente = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/registro/expediente/sinAntecedente`;

const SORT_FIELD_MAP = {
  expediente: "expediente",
  folio: "folio",
  materia: "materia",
  tipoEntrada: "tipoEntrada",
  organoJurisdiccional: "organoJurisdiccional",
  fechaRegistro: "fechaRegistro",
  dependencia: "dd.dependencia",
  asunto: "dd.asunto",
  estatusEtiqueta: "dd.estatus",
  fechaEmision: "dd.fechaEmision",
  fechaEntrega: "dd.fechaEntrega"
};

export const GRID_CONFIG = {
  sortFieldMap: SORT_FIELD_MAP,
  filterMapping: {
    expediente: "expediente",
    folio: "folio",
    asunto: "asunto",
    dependencia: "dependencia",
    estatusEtiqueta: "estatus",
    fechaEmision: {
      type: "dateRange",
      rangeBuilder: (item) => {
        const { fechaFrom, fechaTo } = buildDateRangeFromGridItem(item);
        return { fechaEmisionFrom: fechaFrom, fechaEmisionTo: fechaTo };
      },
    },
    fechaEntrega: {
      type: "dateRange",
      rangeBuilder: (item) => {
        const { fechaFrom, fechaTo } = buildDateRangeFromGridItem(item);
        return { fechaEntregaFrom: fechaFrom, fechaEntregaTo: fechaTo };
      },
    },
  },
};

// --- Bandeja Salida ---
const FILTER_MAPPING_SALIDA = {
  folio: "folio",
  expediente: "expediente",
  materia: "materia",
  tipoEntrada: "tipoEntrada",
  organoJurisdiccional: "organoJurisdiccional",
  fechaRegistro: "fechaRegistro",
};

export const SALIDA_GRID_CONFIG = {
  filterMapping: FILTER_MAPPING_SALIDA,
  sortFieldMap: {
    ...FILTER_MAPPING_SALIDA, // todos los campos son directos, sin path anidado
  },
};


export const fetchRegistrarExpedienteSinAntecedentes = async (payload) => {

  try {
    const response = await axios.post(urlRegistrarOficioSinExpediente, payload);

    return response.data;
  } catch (error) {
    console.error('Error al guardar promoción: ', error);
    throw error;
  }
};

// Función para añadir promocion
export const addPromocion = async (documentoPromocionRecord, file) => {
  const formData = new FormData();
  formData.append('documentoPromocionRecord', JSON.stringify(documentoPromocionRecord));
  formData.append('file', file);
  try {
    const response = await axios.post(urlCarpeta, formData, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al guardar promoción: ', error);
    throw error;
  }
};

// Función para obtener todas las Salidas
export const fetchSalidas = async (token, page = 0, size = 10, sort = '', key = '') => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/salida`, {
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
    console.error('Error al obtener Salidas:', error);
    throw error;
  }
};

export const fetchBandejaSalidaConFiltros = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: SALIDA_GRID_CONFIG.sortFieldMap });
  const base = import.meta.env.REACT_APP_TRIALS_API_URL || "";
  const { data } = await axios.get(`${base}/api/workflow/bandeja/salida?${params.toString()}`);
  data.content = data.content.map((item) => ({
    ...item,
    tipoEntrada:
      ["PENAL", "JUSTICIA PARA ADOLESCENTES"].includes(
        item.materia?.toUpperCase()
      ) && item.tipoEntrada === "DEMANDA"
        ? "CARPETA"
        : item.tipoEntrada,
  }));
  return parsePagedResponse(data, page, pageSize);
};


// Función para dar Salida a TURNADO
export const turnadoDocumento = async (body) => {
  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/salida`, body, {});

    return response.data;
  } catch (error) {
    console.error('Error al cambiar estatus de items del carrito:', error);
    throw error;
  }
};


export const fetchIndicadores = async (isRecepcion) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/indicadores`, {
      params: {
        isRecepcion,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al obtener indicadores:', error);
    throw error;
  }
};

// Cancelar Oficio
export const cancelOficio = async (documentoId) => {
  try {
    const response = await axios.patch(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/oficio/${documentoId}`,
      {},
      {
      }
    );

    return response.data;
  } catch (error) {
    console.log('Error al cancelar el oficio: ', error);
    throw error;
  }
}

// Función para obtener todos los oficios
export const fetchOficios = async ({
  page = 0,
  pageSize = 10,
  sortModel = [],
  filters = {},
}) => {
  const params = buildPagedParams({
    page,
    pageSize,
    sortModel,
    filters,
    sortFieldMap: GRID_CONFIG.sortFieldMap,
  });

  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/oficios`, {
      params,
    });

    return parsePagedResponse(response.data, page, pageSize);
  } catch (error) {
    console.error('Error al obtener los oficios:', error);
    throw error;
  }
};

export const movimientoPersonalJuzgado = async (record) => {
  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion/movimiento`, record, {
    });

    return response.data;
  } catch (error) {
    console.error('Error al realizar movimiento personal en juzgado: ', error);
    throw error;
  }
};

export const turnadoPersonalJuzgado = async (records) => {
  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/asignados/movimiento`, records, {});

    return response.data;
  } catch (error) {
    console.error('Error al realizar el turnado del personal juzgado: ', error);
    throw error;
  }
};

export const addAmparo = async (data) => {
  try {
    const response = await axios.post(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/amparo`, data, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al guardar el amparo : ', error);
    throw error;
  }
};

export const getCaratulaPieza = async (documentoId) => {
  try {
    const response = await axios.get(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/${documentoId}/caratula`, {
      responseType: 'arraybuffer',
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar la caratula:', error);
    throw error;
  }
};

export const getDocumentosImpresion = async (expediente, year) => {
  try {
    const response = await axios.get(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/impresion`, {
      params: { expediente, year },
    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener documentos para impresion:', error);
    throw error;
  }
};

export const getSelloByDocumentoId = async (documentoId) => {
  try {
    const response = await axios.get(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/${documentoId}/sello`, {
      responseType: 'arraybuffer',
    });
    return response.data;
  } catch (error) {
    console.error('Error al generar sello:', error);
    throw error;
  }
};

export const getCaratulaByDocumentoId = async (documentoId) => {
  try {
    const response = await axios.get(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/${documentoId}/caratula`, {
      responseType: 'arraybuffer',
    });
    return response.data;
  } catch (error) {
    console.error('Error al generar caratula:', error);
    throw error;
  }
};

export const printSellosMasivos = async (documentoIds) => {
  try {
    const response = await axios.post(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/impresion/sellos`,
      { documentoIds },
      { responseType: 'arraybuffer' }
    );
    return response.data;
  } catch (error) {
    console.error('Error al generar sellos masivos:', error);
    throw error;
  }
};

export const printCaratulasMasivas = async (documentoIds) => {
  try {
    const response = await axios.post(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/impresion/caratulas`,
      { documentoIds },
      { responseType: 'arraybuffer' }
    );
    return response.data;
  } catch (error) {
    console.error('Error al generar caratulas masivas:', error);
    throw error;
  }
};
export const updateAnexos = async (id, anexos, motivoEdita) => {
  try {
    const data = {
      anexos,
      motivoEdita
    };
    const response = await axios.patch(`${urlDemanda}/${id}/anexos`, data, {
    });
    return response.data;
  } catch (error) {
    console.error('Error al actualizar anexos:', error);
    throw error;
  }
};

export const fetchInfoPromocion = async (id) => {
  try {
    const response = await axios.get(`${urlCarpeta}/${id}`, {
    });

    return response.data;
  } catch (error) {
    console.error('Error al obtener la informacion de la promocion:', error, " con id:", id);
    throw error;
  }
};

export const createExhortoSalida = async (documentoExhortoSalida, file) => {
  const formData = new FormData();
  formData.append('documentoExhortoSalida', JSON.stringify(documentoExhortoSalida));

  if (file) {
    formData.append('file', file);
  }

  try {
    const response = await axios.post(urlExhortoSalida, formData, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al crear el exhorto de salida:', error);
    throw error;
  }
};

export const createSentenciaPublica = async (idDocumento, file) => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    await axios.post(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/sentencia/publica/${idDocumento}`, formData, {

    });
  } catch (error) {
    console.error('Error al crear la sentencia pública:', error);
    throw error;
  }
};

export const adjuntarPromocion = async (promocionId) => {
  const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/promocion/${promocionId}/adjuntar`;

  try {
    const response = await axios.post(url, {}, {});

    return response.data;
  } catch (error) {
    console.error('Error al actualizar la pieza:', error);
    throw error;
  }

};

export const getAmparoById = async (id) => {
  try {
    const response = await axios.get(`${urlGetAmparo}/${id}`, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al obtener la informacion del amparo:', error, " con id:", id);
    throw error;
  }
};

export const updateAmparo = async (id, formData) => {
  try {
    const response = await axios.put(`${urlUpdateAmparo}/${id}`, formData, {

    });

    return response.data;
  } catch (error) {
    console.error("Error al actualizar amparo:", error);
    throw error;
  }
}

const formatDateForAPI = (date, posicion) => {
  if (!date) return null;

  // dateString es "YYYY-MM-DD"
  if (posicion === 'start') {
    return `${date}T00:00:00`; // Fecha inicial a la medianoche
  }
  if (posicion === 'end') {
    return `${date}T23:59:59`; // Fecha final al último segundo
  }
  return `${date}T00:00:00`; // Por si acaso
  // const year = date.getFullYear();
  // const month = (date.getMonth() + 1).toString().padStart(2, '0');
  // const day = date.getDate().toString().padStart(2, '0');
  // const hours = date.getHours().toString().padStart(2, '0');
  // const minutes = date.getMinutes().toString().padStart(2, '0');
  // const seconds = date.getSeconds().toString().padStart(2, '0');

  // return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};

export const getAllTurno = async (token, filters, page = 0, size = 10) => {
  
  const url = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/turno`;

  const params = new URLSearchParams();
  params.append('page', page);
  params.append('size', size);

  if (filters.key) {
    params.append('key', filters.key);
  }
  if (filters.juzgadoId) {
    params.append('juzgadoId', filters.juzgadoId);
  }
  if (filters.juzgadoId) {
    params.append('secretarioId', filters.secretarioId);
  }
  const fechaInicialFormateada = formatDateForAPI(filters.fechaInicial, 'start');
  if (fechaInicialFormateada) {
    params.append('fechaInicial', fechaInicialFormateada);
  }
  const fechaFinalFormateada = formatDateForAPI(filters.fechaFinal, 'end');
  if (fechaFinalFormateada) {
    params.append('fechaFinal', fechaFinalFormateada);
  }
  // if (filters.fechaInicial) {
  //   params.append('fechaInicial', formatDateForAPI(filters.fechaInicial));
  // }
  // if (filters.fechaFinal) {
  //   params.append('fechaFinal', formatDateForAPI(filters.fechaFinal));
  // }

  try {
    const response = await axios.get(url, { 
       headers: {
              Authorization: `Bearer ${token}`,
          },
      params: params 
    });
    return response.data;
  } catch (error) {
    console.error("Error al obtener la bandeja de turnos:", error.response || error);
    throw error;
  }
}

export const fetchAcuerdosVisitaduria = async (token, {page = 0, size = 0, fechaInicio, fechaFin, juzgadoId, tipoAcuerdo, key = '', sort = null}) => {
  try{
    const params = new URLSearchParams();
    params.append("page", page);
    params.append("size", size);

    if(juzgadoId) params.append("juzgadoId", juzgadoId);
    if(tipoAcuerdo) params.append("tipoAcuerdo", tipoAcuerdo);
    if(fechaInicio) params.append("fechaInicio", fechaInicio);
    if(fechaFin) params.append("fechaFin", fechaFin);
    if(key) params.append("key", key);
    if(sort) params.append("sort", sort);

    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/acuerdos-visitaduria?${params.toString()}`,{
      headers: {
          Authorization: `Bearer ${token}`,
      },
  });
  return response.data;
  }catch (error) {
    console.error('Error al listar acuerdos de visitaduría:', error);
    throw error;
  }
}

export const fetchCarpetaVisitaduria = async (token, {page = 0, size = 0, fechaInicio, fechaFin, juzgadoId, tipoEntrada, key = '', sort = null}) => {
  try{
    const params = new URLSearchParams();
    params.append("page", page);
    params.append("size", size);

    if(juzgadoId) params.append("juzgadoId", juzgadoId);
    if(tipoEntrada) params.append("tipoEntrada", tipoEntrada);
    if(fechaInicio) params.append("fechaInicio", fechaInicio);
    if(fechaFin) params.append("fechaFin", fechaFin);
    if(key) params.append("key", key);
    if(sort) params.append("sort", sort);

    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/carpeta/visitaduria/oficialia?${params.toString()}`,{
      headers: {
          Authorization: `Bearer ${token}`,
      },
  });
  return response.data;
  }catch (error) {
    console.error('Error al listar carpetas de visitaduría:', error);
    throw error;
  }
}