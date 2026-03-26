import axios from "api/axiosConfig";

export const fetchList = async (page = 0, size = 10, sort = '', key = '', tipoEntrada
) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion`, {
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
    console.error('Error al listar bandeja recepcion:', error);
    throw error;
  }
};

export const fetchListConFiltros = async ({
  page = 0,
  pageSize = 1,
  sortModel = [],
  filters = {},
}) => {
  const SORT_FIELD_MAP = {
    folio: "folio",
    expediente: "expediente",
    tipoEntrada: "tipoEntrada",
    origen: "origen",
    concepto: "concepto",
    fechaHoraEnvio: "fechaHoraEnvio"
  }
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
  const { folio, expediente, origen, tipoEntrada, concepto, fechaHoraEnvio, key } = filters || {};
  if (folio) params.set("folio", folio);
  if (expediente) params.set("expediente", expediente);
  if (origen) params.set("origen", origen);
  if (tipoEntrada) params.set("tipoEntrada", tipoEntrada);
  if (concepto) params.set("motivoTurnado", concepto);
  if (fechaHoraEnvio) params.set("fechaFrom", fechaHoraEnvio);
  if (key) params.set("key", key);
  const url = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion?${params.toString()}`;
  const { data } = await axios.get(url, {});

  const pageMeta = data.page || {};
  const content = Array.isArray(data.content) ? data.content : [];
  const contentWithId = content.map((it) => ({ id: crypto.randomUUID(), ...it }))
  
    return {
    rows: contentWithId, // DataGrid requiere 'id'
    total: pageMeta.totalElements ?? 0,
    page: pageMeta.number ?? page, // 0-based
    pageSize: pageMeta.size ?? pageSize,
    totalPages:
      pageMeta.totalPages ??
      Math.ceil((pageMeta.totalElements || 0) / (pageMeta.size || pageSize)),
  };
};

export const fetchMotivosDevolucion = async () => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/movimientos`, {

    });

    return response.data;
  } catch (error) {
    console.error('Error al obtener los motivos de devolución:', error);
    throw error;
  }
};

export const createMotivoDevolucion = async (motivo, documentoId, devueltoOficialia) => {

  try {
    const response = await axios.post(
      process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/movimientos/turnado`,
      {
        motivo: motivo,
        documentoId: documentoId,
        devueltoOficialia: devueltoOficialia
      },
      {

      }
    );

    return response.data;
  } catch (error) {
    console.error('Error al guardar el motivo de devolución:', error);
    throw error;
  }
};


export const fetchItemById = async (id) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion/anexos/${id}`, {

    });
    if (!response.data) {
      throw new Error('No se encontró la información');
    }
    return response.data;
  } catch (error) {
    console.error('Error al obtener la información:', error);
    if (error.response) {
      console.error('Respuesta del servidor:', error.response.data);
      console.error('Código de estado:', error.response.status);
    }
    throw new Error('No se pudo obtener la información. Por favor, verifica la conexión e intenta de nuevo.');
  }
};

export const fetchAnexosDocumento = async (movimientoId) => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion/anexos/${movimientoId}`, {

    });
    if (!response.data) {
      throw new Error('No se encontró la información');
    }
    return response.data;
  } catch (error) {
    console.error('Error al obtener la información:', error);
    if (error.response) {
      console.error('Respuesta del servidor:', error.response.data);
      console.error('Código de estado:', error.response.status);
    }
    throw new Error('No se pudo obtener la información. Por favor, verifica la conexión e intenta de nuevo.');
  }
};

export const getReporteTurnado = async (token) => {
  try {

    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/reporteCarga`, {
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar el sello:', error);
    throw error;
  }
};
