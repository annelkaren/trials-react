import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";

const FILTER_MAPPING = {
  folio: "folio",
  remitente: "remitente",
  destinatario: "destinatario",
  estatus: "estatus",
};

const SORT_FIELD_MAP = {
  ...FILTER_MAPPING, // todos los campos son directos, sin path anidado
};

export const GRID_CONFIG = {
  filterMapping: FILTER_MAPPING,
  sortFieldMap: SORT_FIELD_MAP,
};

export const fetchGetMensajeros = async () => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/mensajeros`, {
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar mensajeros:', error);
    throw error;
  }
}

export const fetchGetBandejaSalida = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: GRID_CONFIG.sortFieldMap });
  const base = import.meta.env.REACT_APP_TRIALS_API_URL;
  const { data } = await axios.get(`${base}/api/workflow/bandejaEnvios/?${params.toString()}`);
  const result = parsePagedResponse(data, page, pageSize);
  // El id del DataGrid se mapea desde documentoId
  return { ...result, rows: result.rows.map((item) => ({ ...item, id: item.documentoId })) };
}

export const cambioEstatusBandejaEnviados = async (body) => {
  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandejaEnvios/`, body, {
    });

    return response.data;
  } catch (error) {
    console.error('Error al cambiar estatus de items del carrito de envios:', error);
    throw error;
  }
};

export const digitalizarAcuseOficioOCP = async (data) => {

  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandejaEnvios/digitalizacion`, data, {});

    return response.data;
  } catch (error) {
    console.error('Error al digitalizar el documento:', error);
    throw error;
  }
};

export const obtenerAcuseDocumentoOCP = async (documentoId) => {

  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandejaEnvios/digitalizacion/${documentoId}`, {
      responseType: 'arraybuffer'
    });


    return response.data;

  } catch (error) {
    console.log('Error al descargar el documento: ', error);


  }

}
