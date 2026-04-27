import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";

const FILTER_MAPPING = {
  folio: "folio",
  expediente: "expediente",
  juzgado: "juzgado",
  tipoJuicio: "tipoJuicio",
  estatus: "estatus",
};

const SORT_FIELD_MAP = {
  ...FILTER_MAPPING,
  juzgado: "juzgado.nombre",     // sort usa path anidado
  tipoJuicio: "tipoJuicio.nombre",
};

export const GRID_CONFIG = {
  filterMapping: FILTER_MAPPING,
  sortFieldMap: SORT_FIELD_MAP,
};

export const addPromocionSinExpediente = async (data) => {
  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/promocionesSinExpedientes/`, data, {
     
    });

    return response.data;

  } catch (error) {
    console.error('Error al reasignar el expediente:', error);
    throw error;
  }
}

export const getSelloPromocionSinExpediente = async (promocionId) => {
  try {

    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/promocionesSinExpedientes/sello/${promocionId}`, {
      responseType: 'arraybuffer',
     
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar el sello:', error);
    throw error;
  }
};

export const fetchBandejaPromocionesPendientes = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: GRID_CONFIG.sortFieldMap });
  const base = import.meta.env.REACT_APP_TRIALS_API_URL || "";
  const { data } = await axios.get(`${base}/api/workflow/promocionesSinExpedientes/?${params.toString()}`);
  const result = parsePagedResponse(data, page, pageSize);
  return { ...result, rows: result.rows.map((it) => ({ id: it.idPromocion, ...it })) };
};


export const migrarExpedientePromocion = async (id) => {
  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/promocionesSinExpedientes/asociarExpediente/${id}`,id, {  });

    return response.data;

  } catch (error) {
    console.error('Error al migrar el expediente:', error);
    throw error;
  }
}
