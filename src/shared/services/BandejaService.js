import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";
import { buildDateRangeFromGridItem } from "@/shared/utils/gridDateFilterUtils";

const FILTER_MAPPING = {
  folio: "folio",
  expediente: "expediente",
  materia: "materia",
  tipoEntrada: "tipoEntrada",
  organoJurisdiccional: "organoJurisdiccional",
  fechaRegistro: { type: "dateRange", rangeBuilder: buildDateRangeFromGridItem },
};

const SORT_FIELD_MAP = {
  ...FILTER_MAPPING,
  fechaRegistro: "fechaRegistro", // sort usa campo plano, no el objeto dateRange
};

export const GRID_CONFIG = {
  filterMapping: FILTER_MAPPING,
  sortFieldMap: SORT_FIELD_MAP,
};

export const fetchEntradasConFiltros = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: GRID_CONFIG.sortFieldMap });
  const base = import.meta.env.REACT_APP_TRIALS_API_URL || "";
  const { data } = await axios.get(`${base}/api/workflow/bandeja/entrada?${params.toString()}`);
  data.content = data.content.map((item) => ({
    ...item,
    tipoEntrada:
      ["PENAL", "JUSTICIA PARA ADOLESCENTES"].includes(
        item.materia?.toUpperCase()
      ) && item.tipoEntrada === "DEMANDA"
        ? "CARPETA"
        : item.tipoEntrada,
  }));
  return parsePagedResponse(data, page, pageSize);
};



export const getDocumento = async (documentoId) => {

  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/digitalizacion/${documentoId}`, {
      responseType: 'arraybuffer',

    });


    return response.data;

  } catch (error) {
    console.log('Error al descargar el documento: ', error);


  }

}

export const getDocumentoByCarpetaId = async (carpetaId) => {

  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/digitalizacion/carpeta/${carpetaId}`, {
      responseType: 'arraybuffer',

    });


    return response.data;

  } catch (error) {
    console.log('Error al descargar el documento: ', error);
    throw error;

  }
}

export const getDocumentoByMovimiento = async (movimientoId) => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/digitalizacion/movimiento/${movimientoId}`, {
      responseType: 'arraybuffer',
    });
    return response.data;
  } catch (error) {
    console.log('Error al descargar el documento: ', error);
  }
}



export const UpdateEstatusAnexos = async (data) => {
  try {
    const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/carpeta/recepcion/`, data,
      {
      }
    );

    return response.data;
  } catch (error) {
    console.log('Error al actualizar el estado del documento: ', error);
    throw error;
  }
}

export const fetchListaEstrado = async (page = 0, size = 25, sort = '', searchQuery = '') => {
  try {
    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/listaestrado`, {
      params: {
        page,
        size,
        sort,
        searchQuery
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error al listar estrados:', error);
    throw error;
  }
};

export const obtenerAcuerdoCargado = async (documentoId) => {

  try {

    const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/documentos/acuerdos/${documentoId}`, {
      responseType: 'arraybuffer',

    });

    return response.data;

  } catch (error) {
    console.error("Error al obtener el oficio: ", error)
  }
}

export const autorizarRedigitalizacion = async (documentoId) => {
  try {
    const response = await axios.patch(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/entrada/redigitalizacion/${documentoId}`);

    return response.data;
  } catch (error) {

  }
}
