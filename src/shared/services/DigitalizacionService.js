import axios from "api/axiosConfig";

const API_URL = process.env.REACT_APP_TRIALS_API_URL || "";
const NOTIFICACIONES_SALA_BASE_URL = `${API_URL}/api/workflow/notificacionesSalas`;

const SORT_FIELD_MAP = {
  numeroExpediente: "numeroExpediente",
  tipoSala: "tipoSala",
  nombreDestinatario: "nombreDestinatario",
  correoElectronico: "correoElectronico",
  fechaEnvio: "fechaEnvio",
  fechaTermino: "fechaTermino",
};

export const createDocument = async (documentoNuevo, documentoId) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/workflow/documentos/digitalizacion/${documentoId}`,
      documentoNuevo,
      {}
    );

    return response.data;
  } catch (error) {
    console.error("Error al agregar el documento: ", error);
    throw error;
  }
};

export const createNotificacionSala = async (payload) => {
  const { data } = await axios.post(`${NOTIFICACIONES_SALA_BASE_URL}/`, payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
};

export const downloadNotificacionSalaArchivo = async (idNotificacionSala) => {
  const { data } = await axios.get(`${NOTIFICACIONES_SALA_BASE_URL}/${idNotificacionSala}/archivo`, {
    responseType: "blob",
  });
  return data;
};

export const fetchNotificacionesSala = async ({
  page = 0,
  pageSize = 25,
  sortModel = [],
  filters = {},
}) => {
  const params = new URLSearchParams();

  params.set("page", page);
  params.set("size", pageSize);

  if (Array.isArray(sortModel)) {
    sortModel.forEach(({ field, sort }) => {
      if (!field || !sort) return;
      const mapped = SORT_FIELD_MAP[field] || field;
      params.append("sort", `${mapped},${sort}`);
    });
  }

  const {
    numeroExpediente,
    tipoSala,
    nombreDestinatario,
    correoElectronico,
    fechaEnvio,
    fechaTermino,
    q,
  } = filters || {};

  if (numeroExpediente) params.set("numeroExpediente", numeroExpediente);
  if (tipoSala) params.set("tipoSala", tipoSala);
  if (nombreDestinatario) params.set("nombreDestinatario", nombreDestinatario);
  if (correoElectronico) params.set("correoElectronico", correoElectronico);
  if (fechaEnvio) params.set("fechaEnvio", fechaEnvio);
  if (fechaTermino) params.set("fechaTermino", fechaTermino);
  if (q) params.set("q", q);

  const { data } = await axios.get(`${NOTIFICACIONES_SALA_BASE_URL}/?${params.toString()}`);

  const pageMeta = data?.page || {};
  const content = Array.isArray(data?.content)
    ? data.content
    : Array.isArray(data?.rows)
      ? data.rows
      : [];

  return {
    rows: content.map((item, index) => ({
      id: item.idNotificacionSala || item.id || `${page}-${index}`,
      ...item,
    })),
    total: pageMeta.totalElements ?? data?.total ?? 0,
    page: pageMeta.number ?? page,
    pageSize: pageMeta.size ?? pageSize,
  };
};
