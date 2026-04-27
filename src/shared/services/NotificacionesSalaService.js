import axios from "@/api/axiosConfig";
import { buildDateTimeRangeFromGridItem } from "@/shared/utils/gridDateFilterUtils";

const BASE_URL = `${import.meta.env.REACT_APP_TRIALS_API_URL || ""}/api/workflow/notificacionesSalas`;

const FILTER_MAPPING = {
  numeroExpediente: "numeroExpediente",
  resumenDestinatarios: "nombreDestinatario",
  fechaEnvio: {
    type: "dateRange",
    rangeBuilder: (item) => {
      const { fechaFrom, fechaTo } = buildDateTimeRangeFromGridItem(item);
      return { fechaEnvioFrom: fechaFrom, fechaEnvioTo: fechaTo };
    },
  },
  fechaTermino: {
    type: "dateRange",
    rangeBuilder: (item) => {
      const { fechaFrom, fechaTo } = buildDateTimeRangeFromGridItem(item);
      return { fechaTerminoFrom: fechaFrom, fechaTerminoTo: fechaTo };
    },
  },
};

const SORT_FIELD_MAP = {
  numeroExpediente: "toca",
  nombreSala: "sala.nombre",
  fechaEnvio: "fechaEnvio",
  fechaTermino: "fechaTermino",
  totalDestinatarios: "id",
};

export const GRID_CONFIG = {
  filterMapping: FILTER_MAPPING,
  sortFieldMap: SORT_FIELD_MAP,
};

export const fetchSalasNotificaciones = async () => {
  const { data } = await axios.get(
    `${import.meta.env.REACT_APP_TRIALS_API_URL || ""}/api/core/juzgados/salas/active`
  );
  return Array.isArray(data) ? data : [];
};

export const verifyDiaInhabil = async (fecha) => {
  const { data } = await axios.get(
    `${import.meta.env.REACT_APP_TRIALS_API_URL || ""}/api/core/evento/diainhabil`,
    { params: { fecha } }
  );
  return data;
};

export const createNotificacionSala = async (payload) => {
  const { data } = await axios.post(`${BASE_URL}/`, payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
};

export const fetchNotificacionSalaDetalle = async (idNotificacionSala) => {
  const { data } = await axios.get(`${BASE_URL}/${idNotificacionSala}`);
  return data;
};

export const downloadNotificacionSalaArchivo = async (idNotificacionSala) => {

  try {
    const response = await axios.get(`${BASE_URL}/${idNotificacionSala}/archivo`, {
      responseType: 'arraybuffer',
    });

    return response.data;
  } catch (error) {
    console.error('Error al obtener el archivo:', error);
    throw error;
  }


};

export const downloadAcuseNotificacionSala = async (idNotificacionSalaDestinatario) => {
  const { data } = await axios.get(
    `${BASE_URL}/destinatarios/${idNotificacionSalaDestinatario}/acuse`,
    {
      responseType: 'arraybuffer',
    }
  );
  return data;
};

export const downloadAcuseNotificacionNoEntregada = async (idNotificacionSalaDestinatario) => {
  const { data } = await axios.get(
    `${BASE_URL}/destinatarios/${idNotificacionSalaDestinatario}/acuse-no-entregada`,
    {
      responseType: 'arraybuffer',
    }
  );
  return data;
};

export const verifyNotificacionSalaEstatus = async (idNotificacionSalaDestinatario) => {
  const { data } = await axios.post(
    `${BASE_URL}/destinatarios/${idNotificacionSalaDestinatario}/verify-status`
  );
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
    salaId,
    nombreDestinatario,
    correoElectronico,
    fechaEnvioFrom,
    fechaEnvioTo,
    fechaTerminoFrom,
    fechaTerminoTo,
    q,
    key,
  } = filters || {};

  if (numeroExpediente) params.set("numeroExpediente", numeroExpediente);
  if (salaId) params.set("salaId", salaId);
  if (nombreDestinatario) params.set("nombreDestinatario", nombreDestinatario);
  if (correoElectronico) params.set("correoElectronico", correoElectronico);
  if (fechaEnvioFrom) params.set("fechaEnvioFrom", fechaEnvioFrom);
  if (fechaEnvioTo) params.set("fechaEnvioTo", fechaEnvioTo);
  if (fechaTerminoFrom) params.set("fechaTerminoFrom", fechaTerminoFrom);
  if (fechaTerminoTo) params.set("fechaTerminoTo", fechaTerminoTo);
  if (q || key) params.set("q", q || key);

  const { data } = await axios.get(`${BASE_URL}/?${params.toString()}`);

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
