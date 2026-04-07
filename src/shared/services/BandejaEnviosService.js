import axios from "api/axiosConfig";

const SORT_FIELD_MAP = {
  folio: "folio",
  remitente: "remitente",
  destinatario: "destinatario",
  estatus: "estatus"
}

export const fetchGetMensajeros = async () => {
  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/mensajeros`, {
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar mensajeros:', error);
    throw error;
  }
}

export const fetchGetBandejaSalida = async ({
  page = 0,
  pageSize = 25,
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

  const { key, folio, remitente, destinatario, estatus } = filters || {};

  if (key) params.set("key", key);
  if (folio) params.set("folio", folio);
  if (remitente) params.set("remitente", remitente);
  if (destinatario) params.set("destinatario", destinatario);
  if (estatus) params.set("estatus", estatus);


  const base = process.env.REACT_APP_TRIALS_API_URL;
  const url = `${base}/api/workflow/bandejaEnvios/?${params.toString()}`;

  const { data } = await axios.get(url);

  const pageMeta = data.page || {};
  const content = Array.isArray(data.content) ? data.content : [];

  return {
    rows: content.map(item => ({
      ...item,
      id: item.documentoId
    })),
    total: pageMeta.totalElements ?? 0,
    page: pageMeta.number ?? page,
    pageSize: pageMeta.size ?? pageSize,
    totalPages:
      pageMeta.totalPages ??
      Math.ceil((pageMeta.totalElements || 0) / (pageMeta.size || pageSize)),
  };


}

export const cambioEstatusBandejaEnviados = async (body) => {
  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandejaEnvios/`, body, {
    });

    return response.data;
  } catch (error) {
    console.error('Error al cambiar estatus de items del carrito de envios:', error);
    throw error;
  }
};

export const digitalizarAcuseOficioOCP = async (data) => {

  try {
    const response = await axios.post(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandejaEnvios/digitalizacion`, data, {});

    return response.data;
  } catch (error) {
    console.error('Error al digitalizar el documento:', error);
    throw error;
  }
};

export const obtenerAcuseDocumentoOCP = async (documentoId) => {

  try {
    const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandejaEnvios/digitalizacion/${documentoId}`, {
      responseType: 'arraybuffer'
    });


    return response.data;

  } catch (error) {
    console.log('Error al descargar el documento: ', error);


  }

}
