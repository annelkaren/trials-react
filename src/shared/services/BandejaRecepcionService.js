import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";

// FILTER_MAPPING: column field → parámetro backend
// Nota: "concepto" y "fechaHoraEnvio" tienen nombres distintos en backend para filter vs sort
const FILTER_MAPPING = {
  folio: "folio",
  expediente: "expediente",
  tipoEntrada: "tipoEntrada",
  origen: "origen",
  concepto: "motivoTurnado",       // filter: column "concepto" → backend "motivoTurnado"
  fechaHoraEnvio: "fechaFrom",     // filter: column "fechaHoraEnvio" → backend "fechaFrom"
};

// SORT_FIELD_MAP: sort usa los nombres reales del campo en BD, distintos a los params de filter
const SORT_FIELD_MAP = {
  ...FILTER_MAPPING,
  concepto: "concepto",            // sort usa el campo real, no "motivoTurnado"
  fechaHoraEnvio: "fechaHoraEnvio", // sort usa el campo real, no "fechaFrom"
};

export const GRID_CONFIG = {
  filterMapping: FILTER_MAPPING,
  sortFieldMap: SORT_FIELD_MAP,
};

export const fetchList = async (page = 0, size = 10, sort = '', key = '', tipoEntrada
) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion`, {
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

export const fetchListConFiltros = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: GRID_CONFIG.sortFieldMap });
  const url = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion?${params.toString()}`;
  const { data } = await axios.get(url);
  const result = parsePagedResponse(data, page, pageSize);
  // El backend no devuelve id propio; se asigna uno temporal para el DataGrid
  return {
    ...result,
    rows: result.rows.map((it) => ({
      id: crypto.randomUUID(),
      ...it,
      tipoEntrada:
        ["PENAL", "JUSTICIA PARA ADOLESCENTES"].includes(
          it.materia?.toUpperCase()
        ) && it.tipoEntrada === "DEMANDA"
          ? "CARPETA"
          : it.tipoEntrada,
    })),
  };
};

export const fetchMotivosDevolucion = async () => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/movimientos`, {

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
      import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/movimientos/turnado`,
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
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion/anexos/${id}`, {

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
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/recepcion/anexos/${movimientoId}`, {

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

    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/reporteCarga`, {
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
