import axios from "@/api/axiosConfig";
import { buildDateRangeFromGridItem } from "@/shared/utils/gridDateFilterUtils";

export const fetchAudienciasGenerales = async (page = 0, size = 20, sort = '', key = '') => {
  try {
    const response = await axios.get(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/bandeja/audienciasgenerales`,
      {

        params: {
          page,
          size,
          sort,
          key,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error al obtener audiencias generales:', error);
    throw error;
  }
};

const FILTER_MAPPING_AUDIENCIAS = {
  tipoAudiencia: "tipoAudiencia",
  juez: "juez",
  numCarpeta: "numCarpeta",
  lugar: "lugar",
  estatus: "estatus",
  fechaHora: {
    type: "dateRange",
    rangeBuilder: (item) => buildDateRangeFromGridItem(item, {
      serializeFrom: (value) => String(value).split("T")[0],
      serializeTo: (value) => String(value).split("T")[0],
    }),
  },
};

const SORT_FIELD_MAP_AUDIENCIAS = {
  tipoAudiencia: "tipoAudiencia",
  juez: "juez",
  numCarpeta: "numCarpeta",
  lugar: "lugar",
  fechaHora: "fechaHora",
  estatus: "estatus",
};

export const GRID_CONFIG = {
  filterMapping: FILTER_MAPPING_AUDIENCIAS,
  sortFieldMap: SORT_FIELD_MAP_AUDIENCIAS,
};

export const fetchAudienciasGeneralesConFiltros = async ({
  page = 0,
  pageSize = 20,
  sortModel = [],
  filters = {},
}) => {
  try {
    const params = new URLSearchParams();

    params.set("page", page);
    params.set("size", pageSize);

    if (Array.isArray(sortModel)) {
      sortModel.forEach(({ field, sort }) => {
        if (!field || !sort) return;
        const mapped = SORT_FIELD_MAP_AUDIENCIAS[field] || field;
        params.append("sort", `${mapped},${sort}`);
      });
    }

    const {
      key,
      tipoAudiencia,
      juez,
      numCarpeta,
      lugar,
      estatus,
      fechaFrom,
      fechaTo,
    } = filters || {};

    if (key) params.set("key", key);
    if (tipoAudiencia) params.set("tipoAudiencia", tipoAudiencia);
    if (juez) params.set("juez", juez);
    if (numCarpeta) params.set("numCarpeta", numCarpeta);
    if (lugar) params.set("lugar", lugar);
    if (estatus) params.set("estatus", estatus);
    if (fechaFrom) params.set("fechaFrom", fechaFrom);
    if (fechaTo) params.set("fechaTo", fechaTo);

    const { data } = await axios.get(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/bandeja/audienciasgenerales?${params.toString()}`
    );

    const pageMeta = data.page || {};
    const content = Array.isArray(data.content) ? data.content : [];

    return {
      rows: content,
      total: pageMeta.totalElements ?? 0,
      page: pageMeta.number ?? page,
      pageSize: pageMeta.size ?? pageSize,
      totalPages:
        pageMeta.totalPages ??
        Math.ceil((pageMeta.totalElements || 0) / (pageMeta.size || pageSize)),
    };
  } catch (error) {
    console.error("Error al obtener audiencias generales:", error);
    throw error;
  }
};


export const removeAudiencia = async (id) => {
  try {
    const response = await axios.delete(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/audienciasgenerales/${id}`, {

    });

    return response.data;
  } catch (error) {
    console.error('Error al eliminar el registro:', error);
    throw error;
  }
};

export const diferirAudiencia = async (id) => {
  try {
    const response = await axios.patch(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/audienciasgenerales/diferir/${id}`,
      {},
      {

      });

    return response.data;
  } catch (error) {
    console.error('Error al diferir la audiencia:', error);
    throw error;
  }
};

export const fetchAudienciasMotivos = async () => {
  try {
    const response = await axios.get(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias/motivos`,
      {

      }
    );
    return response.data;
  } catch (error) {
    console.error('Error al obtener los motivos de audiencias:', error);
    throw error;
  }
};

export const fetchEstatusAudiencias = async () => {
  try {
    const response = await axios.get(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias/estatus`,
      {}
    );
    return response.data;
  } catch (error) {
    console.error('Error al obtener los estatus de audiencias:', error);
    throw error;
  }
};

export const setHoraAudiencia = async (idAudiencia, hora, inicio) => {
  try {
    const response = await axios.post(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias/horaInicio`,
      {
        idAudiencia,
        hora,
        isInicio: inicio,
      },
      {

      }
    );
    return response.data;
  } catch (error) {
    console.error('Error al actualizar la hora de la audiencia:', error);
    throw error;
  }
};

export const audienciaTabGeneral = async (audienciaTabGeneralRecord) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias/tabGeneral`,
      audienciaTabGeneralRecord,
      {

      }
    );
    return response.data;
  } catch (error) {
    console.error('Error al actualizar la audiencia en la pestaña general:', error);
    throw error;
  }
};

export const createActaMinima = async (documentoNuevo, audienciaId) => {
  try {
    const response = await axios.post(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias/tabGeneral/${audienciaId}`,
      documentoNuevo,
      {
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error al actualizar la audiencia en la pestaña general:', error);
    throw error;
  }
};

export const getActaMinima = async (audienciaId) => {

  try {
    const response = await axios.get(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias/${audienciaId}/actaMinima`,
      {
        responseType: 'arraybuffer',

      }
    );
    return response.data;

  } catch (error) {
    console.log('Error al descargar el documento: ', error);


  }

};

export const guardarActaMinima = async (file, audienciaId) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias/${audienciaId}/guardarActaMinima`,
      formData
    );
    return response.data;
  } catch (error) {
    console.error('Error al subir el Acta Mínima:', error);
    throw error;
  }
}

export const fetchAudienciasPruebas = async (page = 0, size = 20, id) => {
  try {
    const response = await axios.get(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias-pruebas/${id}`,
      {

        params: {
          page,
          size,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error al obtener Detalles de Pruebas:', error);
    throw error;
  }
};

export const fetchDocumentoPrueba = async (token, documentoId) => {
  try {
    const response = await axios.get(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias-pruebas/pruebaDoc/${documentoId}`, {
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;

  } catch (error) {
    console.error('Error al generar el Prueva:', error);
    throw error;
  }
};


export const fetchDesistimientoAdmision = async (token, id, desAdm) => {
  try {
    const response = await axios.post(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias-pruebas/${id}`,
      desAdm, // Estatus 'desAdm' enviado en el cuerpo de la solicitud
      {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Error al realizar la solicitud:', error);
    throw error;
  }
};


export const getAudienciaProgramada = async (carpetaId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/audiencias/programadas/${carpetaId}`
    );
    return response.data;
  } catch (error) {
    console.log("No se pudo verificar la progrmación de la carpeta con id " + carpetaId);

  }
}

export const fetchParticipantesAudiencia = async (carpetaId, audienciaId) => {
  try {
    const response = await axios.get(
      `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/participantes/audiencia/${audienciaId}/carpeta/${carpetaId}`
    );
    return response.data;
  } catch (error) {
    console.log("No fue posible obtener los participantes.");

  }
}
