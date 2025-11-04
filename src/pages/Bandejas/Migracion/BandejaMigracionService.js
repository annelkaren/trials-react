import axios from "axios";
const END_PONT_TURNAR_EXPEDIENTE = process.env.REACT_APP_TRIALS_API_URL + "/api/workflow/bandeja/migracion/turnar";
const END_PONT_MIGRAR_DOCS_EXPEDIENTE = process.env.REACT_APP_TRIALS_API_URL + "/api/workflow/bandeja/migracion/migrarDocumentos";
// Mapea columnas del Grid → campos de orden del backend
const SORT_FIELD_MAP = {
  idMigracion: "id",
  estadoMigracion: "estatus",
  observacionesMigracion: "observaciones",
  asignacionAnterior: "asignacionAnterior",
  puestoAsignacionAnterior: "puestoAsignacionAnterior",
  expediente: "carpeta.expediente"
};

/**
 * Llama al endpoint de bandeja de migración con paginación/orden/filtros.
 * Ajusta la URL según tu controller. Si tu @GetMapping es "/bandeja", usa:
 *   `/api/workflow/bandeja/migracion/bandeja?`
 * En tu mensaje anterior estás usando `/api/workflow/bandeja/migracion?`, lo dejo así para respetar tu back.
 */
export const fetchBandejaMigracion = async ({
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
      params.append("sort", `${mapped},${sort}`); // ej: estatus,asc
    });
  }

  // Filtros soportados por tu back
  const { estado, juzgadoId, expediente, q } = filters || {};
  if (estado) params.set("estado", estado);
  if (juzgadoId) params.set("juzgadoId", juzgadoId);
  if (expediente) params.set("expediente", expediente);
  if (q) params.set("q", q);

  const base = process.env.REACT_APP_TRIALS_API_URL || "";
  const url = `${base}/api/workflow/bandeja/migracion?${params.toString()}`;

  const { data } = await axios.get(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  // Tu backend devuelve: { content: [...], page: { size, number, totalElements, totalPages } }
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
};

export const turnarExpedienteMigrado = async (token, data) => {
  try {
    const response = await axios.post(END_PONT_TURNAR_EXPEDIENTE, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response;
  } catch (error) {
    console.error('Error actualizar detalle expediente:', error);
    throw error;
  }
};

export const migrarDocumentosExpediente = async (token, data) => {
  try {
    const response = await axios.post(END_PONT_MIGRAR_DOCS_EXPEDIENTE, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response;
  } catch (error) {
    console.error('Error al migrar documetos del expediente:', error);
    throw error;
  }
}
