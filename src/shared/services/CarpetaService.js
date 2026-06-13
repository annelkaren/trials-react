import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";
import { buildDateRangeFromGridItem, buildDateTimeRangeFromGridItem } from "@/shared/utils/gridDateFilterUtils";

const urlCarpeta = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/carpeta`;
const urlCarpetaPromSinExpediente = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/carpeta/promocion-sin-expediente`;
const urlCarpetaHistorial = import.meta.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/historial`;

// --- Historial de registros ---
const FILTER_MAPPING_HISTORIAL = {
    folio: "folio",
    expediente: "expediente",
    materia: "materia",
    tipoEntrada: "tipoEntrada",
    organoJurisdiccional: "organoJurisdiccional",
    fechaRegistro: { type: "dateRange", rangeBuilder: buildDateTimeRangeFromGridItem },
};

const SORT_FIELD_MAP_HISTORIAL = {
    ...FILTER_MAPPING_HISTORIAL,
    fechaRegistro: "fechaRegistro", // sort usa campo plano, no el objeto dateRange
};

export const HISTORIAL_GRID_CONFIG = {
    filterMapping: FILTER_MAPPING_HISTORIAL,
    sortFieldMap: SORT_FIELD_MAP_HISTORIAL,
};

// --- Libro de Gobierno ---
const FILTER_MAPPING_LIBRO_GOBIERNO = {
    numExpediente: "numExpediente",
    fechaHora: { type: "dateRange", rangeBuilder: buildDateRangeFromGridItem },
    tipoJuicio: "descripcion",
    actor: "actor",
    demandado: "demandado",
    cujus: "cujus",
};

const SORT_FIELD_MAP_LIBRO_GOBIERNO = {
    ...FILTER_MAPPING_LIBRO_GOBIERNO,
    fechaHora: "fechaHora",   // sort usa campo plano, no el objeto dateRange
    tipoJuicio: "descripcion",
};

export const LIBRO_GOBIERNO_GRID_CONFIG = {
    filterMapping: FILTER_MAPPING_LIBRO_GOBIERNO,
    sortFieldMap: SORT_FIELD_MAP_LIBRO_GOBIERNO,
};

// --- Archivo Judicial Histórico ---
const FILTER_MAPPING_HISTORICO_ARCHIVO = {
    folio: "folio",
    expediente: "expediente",
    materia: "materia",
    tipoEntrada: "tipoEntrada",
    organoJurisdiccional: "organoJurisdiccional",
    fechaRegistro: "fechaRegistro",
};

const SORT_FIELD_MAP_HISTORICO_ARCHIVO = {
    ...FILTER_MAPPING_HISTORICO_ARCHIVO,
    pn_id: "pn_id",
};

export const HISTORICO_ARCHIVO_GRID_CONFIG = {
    filterMapping: FILTER_MAPPING_HISTORICO_ARCHIVO,
    sortFieldMap: SORT_FIELD_MAP_HISTORICO_ARCHIVO,
};

//CARPETA   
export const fetchCarpetaActorDemandado = async (data) => {
    try {
        const response = await axios.get(urlCarpeta, {
            params: data
        });
        return response.data;
    } catch (error) {
        console.error('Error al encontrar la carpeta:', error);
        throw error;
    }
};

export const fetchCarpetaPromSinExpediente = async (data) => {
    try {
        const response = await axios.get(urlCarpetaPromSinExpediente, {
            params: data
        });
        return response.data;
    } catch (error) {
        console.error('Error al encontrar la carpeta:', error);
        throw error;
    }
};

export const fetchPersonasByCarpetaId = async (carpetaId) => {
    try {
        const response = await axios.get(`${urlCarpeta}/personas/${carpetaId}`, {
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener las personas:', error);
        throw error;
    }
};

export const fetchInfoExpediente = async (docId) => {
    try {
        const response = await axios.get(`${urlCarpeta}/recepcion/${docId}`, {

        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener la información del expediente:', error);
        throw error;
    }
};

export const fetchCatalogos = async (catalogo) => {
    const url = `${urlCarpeta}/enums/${catalogo}`;

    try {
        const response = await axios.get(url, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener el catálogo', error);
        throw error;
    }

};

export const fetchNumeroPieza = async (data) => {
    const url = `${urlCarpeta}/piezas/numPieza?clavePieza=${data.clavePieza}&carpetaId=${data.carpetaId}`;

    try {
        const response = await axios.get(url, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener el numero de pieza:', error);
        throw error;
    }

};

export const fetchExpedienteDetalle = async (docId) => {
    try {
        const response = await axios.get(`${urlCarpeta}/expediente/detalle/${docId}`, {
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener la informacion del expediente:', error);
        throw error;
    }
};

export const updateDetalleExpediente = async (data, docId) => {
    try {
        const response = await axios.post(`${urlCarpeta}/expediente/detalle/${docId}`, data, {
        });
        return response.data;
    } catch (error) {
        console.error('Error actualizar detalle expediente:', error);
        throw error;
    }
};

export const fetchPiezas = async (data) => {
    const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/piezas?documentoId=${data.documentoId}`;

    try {
        const response = await axios.get(url, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener el numero de pieza:', error);
        throw error;
    }

};

export const createPiezas = async (data) => {
    const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/piezas/adjuntar?carpetaId=${data.carpetaId}`;

    try {
        const response = await axios.post(url, data.pieza, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener el numero de pieza:', error);
        throw error;
    }

};

export const adjuntarPieza = async (data) => {
    const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/piezas/adjuntar?piezaId=${data.piezaId}`;

    try {
        const response = await axios.put(url, data.pieza, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener el numero de pieza:', error);
        throw error;
    }

};

export const fetchDocumentosAndPiezas = async (data, key) => {
    const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/documentos/${data.carpetaId}`;

    try {
        const response = await axios.get(url, {

            params: {
                key: key
            }
        });

        return response.data;
    } catch (error) {
        console.error('Error al obtener los documentos de la carpeta:', error);
        throw error;
    }

};

export const acoplarPieza = async (data) => {
    const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/piezas/acoplar?piezaId=${data.piezaId}&estatus=${data.estatus}`;

    try {
        const response = await axios.post(url, {}, {});
        return response.data;
    } catch (error) {
        console.error('Error al actualizar la pieza:', error);
        throw error;
    }

};

export const fetchLibroGobierno = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
    const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: LIBRO_GOBIERNO_GRID_CONFIG.sortFieldMap });
    const base = import.meta.env.REACT_APP_TRIALS_API_URL || "";
    const { data } = await axios.get(`${base}/api/workflow/carpeta/librogobierno?${params.toString()}`);
    return parsePagedResponse(data, page, pageSize);
};

export const fetchCarpetaSentencia = async (data) => {
    const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/sentencia`;

    try {
        const response = await axios.get(url, {

            params: data
        });

        return response.data;
    } catch (error) {
        console.error('Error al obtener los documentos de la carpeta:', error);
        throw error;
    }

};

export const changeEstadoCarpeta = async (data) => {
    const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/actualizar-estado`;

    try {
        const response = await axios.post(url, data, {

        });

        return response.data;
    } catch (error) {
        console.error('Error al actualizar el estado:', error);
        throw error;
    }
};

export const fetchCarpetaByExpedienteAndEstado = async (numExpediente, year, estado, juzgadoId) => {
    const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/expedientes`;

    try {
        const response = await axios.get(url, {
            params: {
                numExpediente,
                year,
                estado,
                idJuzgado: juzgadoId,
            },

        });

        return response.data;
    } catch (error) {
        console.error("Error al obtener los expedientes:", error);
        throw error;
    }
};

export const devolverArchivoJudicial = async (data) => {
    const url = `${import.meta.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/devolver/archivo-judicial`;
    try {
        const response = await axios.post(url, data, {

        });

        return response.data;
    } catch (error) {
        console.error('Error al devolver los expedientes:', error);
        throw error;
    }
};

//END POINTS DE HISTORIAL:

export const findAllHistorialRegistroOficialias = async (token, page = 0, size = 10, searchQuery) => {
    try {
        const sort = 'fechaAsignacion,desc';
        const params = { sort, page, size };


        if (searchQuery) {
            params.key = searchQuery;
        }

        const response = await axios.get(urlCarpetaHistorial, {
            headers: { Authorization: `Bearer ${token} ` },
            params
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener el historial de registros:', error);
        throw error;
    }
};

const fetchHistorialBase = async ({ url, page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
    const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: HISTORIAL_GRID_CONFIG.sortFieldMap });
    const base = import.meta.env.REACT_APP_TRIALS_API_URL || "";
    const { data } = await axios.get(`${base}${url}?${params.toString()}`);
    const result = parsePagedResponse(data, page, pageSize);
    return {
        ...result,
        rows: result.rows.map((it) => ({
        id: it.idMigracion,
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

export const fetchHistorialRegistrosConFiltros = ({ page, pageSize, sortModel, filters }) =>
    fetchHistorialBase({ url: "/api/workflow/bandeja/historial", page, pageSize, sortModel, filters });

export const fetchHistorialArchivoJudicial = ({ page, pageSize, sortModel, filters }) =>
    fetchHistorialBase({ url: "/api/workflow/archivojudicial/historico", page, pageSize, sortModel, filters });

