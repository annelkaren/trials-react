import axios from "api/axiosConfig";

const urlCarpeta = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documento/promocion`;
const urlDemanda = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/demanda`;
const urlExhortoSalida = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/exhorto/salida`;
const urlGetAmparo = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/amparo`;
const urlUpdateAmparo = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/amparo/update`;
const urlRegistrarOficioSinExpediente = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/registro/expediente/sinAntecedente`;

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
}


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
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/salida`, {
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

//función de lisrar con filtros:
export const fetchBandejaSalidaConFiltros = async ({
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
  const { folio, expediente, materia, tipoEntrada, organoJurisdiccional, fechaRegistro, key } = filters || {};

  if (folio) params.set("folio", folio);
  if (expediente) params.set("expediente", expediente);
  if (materia) params.set("materia", materia);
  if (tipoEntrada) params.set("tipoEntrada", tipoEntrada);
  if (organoJurisdiccional) params.set("organoJurisdiccional", organoJurisdiccional);
  if (fechaRegistro) params.set("fechaRegistro", fechaRegistro);

  if (key) params.set("key", key);

  const base = process.env.REACT_APP_TRIALS_API_URL || "";
  const url = `${base}/api/workflow/bandeja/salida?${params.toString()}`;

  const { data } = await axios.get(url, {});

  const pageMeta = data.page || {};
  const content = Array.isArray(data.content) ? data.content : [];

  return {
    rows: content.map((it) => ({ id: it.idMigracion, ...it })), // DataGrid requiere 'id'
    total: pageMeta.totalElements ?? 0,
    page: pageMeta.number ?? page, // 0-based
    pageSize: pageMeta.size ?? pageSize,
    totalPages:
      pageMeta.totalPages ??
      Math.ceil((pageMeta.totalElements || 0) / (pageMeta.size || pageSize)),
  };

}


// Función para dar Salida a TURNADO
export const turnadoDocumento = async (body) => {
  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/salida`, body, {});

    return response.data;
  } catch (error) {
    console.error('Error al cambiar estatus de items del carrito:', error);
    throw error;
  }
};


export const fetchIndicadores = async (isRecepcion) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/indicadores`, {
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
    const response = await axios.patch(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/oficio/${documentoId}`,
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
  const params = new URLSearchParams();

  // Paginación
  params.set("page", page);
  params.set("size", pageSize);

  // Orden (Si no hay, usamos defaults)
  if (Array.isArray(sortModel) && sortModel.length > 0) {
    sortModel.forEach(({ field, sort }) => {
      if (!field || !sort) return;
      const mapped = SORT_FIELD_MAP[field] || field;
      params.append("sort", `${mapped},${sort}`);
    });
  } else {
    // Defaults originales si no hay ordenamiento del grid
    params.append("sort", "estatus,asc");
    params.append("sort", "dd.fechaEmision,desc");
  }

  // Filtros
  const { q, numExpediente, folio, asunto, fechaEmisionFrom, fechaEmisionTo, fechaEntregaFrom, fechaEntregaTo } = filters || {};

  if (q) params.set("key", q);
  if (numExpediente) params.set("expediente", numExpediente);
  if (folio) params.set("folio", folio);
  if (asunto) params.set("asunto", asunto);
  if (fechaEmisionFrom) params.set("fechaEmisionFrom", fechaEmisionFrom);
  if (fechaEmisionTo) params.set("fechaEmisionTo", fechaEmisionTo);
  if (fechaEntregaFrom) params.set("fechaEntregaFrom", fechaEntregaFrom);
  if (fechaEntregaTo) params.set("fechaEntregaTo", fechaEntregaTo);

  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/oficios`, {
      params: params,
    });

    return response.data;
  } catch (error) {
    console.error('Error al obtener los oficios:', error);
    throw error;
  }
};

export const movimientoPersonalJuzgado = async (record) => {
  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion/movimiento`, record, {
    });

    return response.data;
  } catch (error) {
    console.error('Error al realizar movimiento personal en juzgado: ', error);
    throw error;
  }
};

export const turnadoPersonalJuzgado = async (records) => {
  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/asignados/movimiento`, records, {});

    return response.data;
  } catch (error) {
    console.error('Error al realizar el turnado del personal juzgado: ', error);
    throw error;
  }
};

export const addAmparo = async (data) => {
  try {
    const response = await axios.post(`${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/amparo`, data, {

    });
    return response.data;
  } catch (error) {
    console.error('Error al guardar el amparo : ', error);
    throw error;
  }
};

export const getCaratulaPieza = async (documentoId) => {
  try {
    const response = await axios.get(`${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/${documentoId}/caratula`, {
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
    const response = await axios.get(`${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/impresion`, {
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
    const response = await axios.get(`${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/${documentoId}/sello`, {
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
    const response = await axios.get(`${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/${documentoId}/caratula`, {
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
      `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/impresion/sellos`,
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
      `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/impresion/caratulas`,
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
    await axios.post(`${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/sentencia/publica/${idDocumento}`, formData, {

    });
  } catch (error) {
    console.error('Error al crear la sentencia pública:', error);
    throw error;
  }
};

export const adjuntarPromocion = async (promocionId) => {
  const url = `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/documentos/promocion/${promocionId}/adjuntar`;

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
