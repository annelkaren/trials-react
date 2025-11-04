import axios from '../../../api/axiosConfig';
const SORT_FIELD_MAP = {
  folio: "folio",
  expediente: "expediente",
  juzgado: "juzgado.nombre",
  tipoJuicio: "tipoJuicio.nombre",
  estatus: "estatus",
  tipoPromocion: "tipoPromocion"
};

export const addPromocionSinExpediente = async (token, data) => {
  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/promocionesSinExpedientes/`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    console.error('Error al reasignar el expediente:', error);
    throw error;
  }
}

export const getSelloPromocionSinExpediente = async (token, promocionId) => {
  try {

    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/promocionesSinExpedientes/sello/${promocionId}`, {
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

export const fetchBandejaPromocionesPendientes = async ({
  token,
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
      params.append("sort", `${mapped},${sort}`);
    });
  }

  // Filtros soportados por tu back
  const { folio, expediente, juzgado, tipoJuicio, estatus, tipoPromocion, q } = filters || {};
  if (folio) params.set("folio", folio);
  if (juzgado) params.set("juzgado", juzgado);
  if (tipoJuicio) params.set("tipoJuicio", tipoJuicio);
  if (estatus) params.set("estatus", estatus);
  if (tipoPromocion) params.set("tipoPromocion", tipoPromocion);
  if (expediente) params.set("expediente", expediente);
  if (q) params.set("q", q);

  const base = process.env.REACT_APP_TRIALS_API_URL || "";
  const url = `${base}/api/workflow/promocionesSinExpedientes/?${params.toString()}`;

  const { data } = await axios.get(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const pageMeta = data.page || {};
  const content = Array.isArray(data.content) ? data.content : [];

  return {
    rows: content.map((it) => ({ id: it.idPromocion, ...it })),
    total: pageMeta.totalElements ?? 0,
    page: pageMeta.number ?? page,
    pageSize: pageMeta.size ?? pageSize,
    totalPages:
      pageMeta.totalPages ??
      Math.ceil((pageMeta.totalElements || 0) / (pageMeta.size || pageSize)),
  };
};


export const migrarExpedientePromocion = async (token, id) => {
  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/promocionesSinExpedientes/asociarExpediente/${id}`,id, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    console.error('Error al migrar el expediente:', error);
    throw error;
  }
}
