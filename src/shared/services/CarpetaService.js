import axios from "api/axiosConfig";
const urlCarpeta = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/carpeta`;
const urlCarpetaPromSinExpediente = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/carpeta/promocion-sin-expediente`;
const urlCarpetaHistorial = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/historial`;

const SORT_FIELD_MAP = {
    expediente: "expediente",
    folio: "folio",
    materia: "materia",
    tipoEntrada: "tipoEntrada",
    organoJurisdiccional: "organoJurisdiccional",
    fechaRegistro: "fechaRegistro"
}

const SORT_FIELD_MAP_LIBRO_GOBIERNO = {
    expediente: "expediente",
    folio: "folio",
    materia: "materia",
    tipoEntrada: "tipoEntrada",
    organoJurisdiccional: "organoJurisdiccional",
    fechaRegistro: "fechaRegistro"
}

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
    const url = `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/piezas?documentoId=${data.documentoId}`;

    try {
        const response = await axios.get(url, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener el numero de pieza:', error);
        throw error;
    }

};

export const createPiezas = async (data) => {
    const url = `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/piezas/adjuntar?carpetaId=${data.carpetaId}`;

    try {
        const response = await axios.post(url, data.pieza, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener el numero de pieza:', error);
        throw error;
    }

};

export const adjuntarPieza = async (data) => {
    const url = `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/piezas/adjuntar?piezaId=${data.piezaId}`;

    try {
        const response = await axios.put(url, data.pieza, {});

        return response.data;
    } catch (error) {
        console.error('Error al obtener el numero de pieza:', error);
        throw error;
    }

};

export const fetchDocumentosAndPiezas = async (data, key) => {
    const url = `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/documentos/${data.carpetaId}`;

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
    const url = `${process.env.REACT_APP_TRIALS_API_URL}/api/workflow/carpeta/piezas/acoplar?piezaId=${data.piezaId}&estatus=${data.estatus}`;

    try {
        const response = await axios.post(url, {}, {});
        return response.data;
    } catch (error) {
        console.error('Error al actualizar la pieza:', error);
        throw error;
    }

};

export const fetchLibroGobierno = async ({
    page = 0,
    pageSize = 1,
    sortModel = [],
    filters = {},
}) => {
    console.log(page, pageSize, sortModel, filters);
    try {
        const params = new URLSearchParams();

        //Paginación:
        params.set("page", page);
        params.set("size", pageSize);

        //Sort 
        if (Array.isArray(sortModel)) {
            sortModel.forEach(({ field, sort }) => {
                if (!field || !sort) return;
                const mapped = SORT_FIELD_MAP_LIBRO_GOBIERNO[field] || field;
                params.append("sort", `${mapped},${sort}`); // ej: estatus,asc
            });
        }

        //Filtros:
        const { expediente, folio, materia, tipoEntrada, organoJurisdiccional, fechaRegistro, key } = filters || {};

        if (expediente) params.set("expediente", expediente);
        if (folio) params.set("folio", folio);
        if (materia) params.set("materia", materia);
        if (tipoEntrada) params.set("tipoEntrada", tipoEntrada);
        if (organoJurisdiccional) params.set("organoJurisdiccional", organoJurisdiccional);
        if (fechaRegistro) params.set("fechaRegistro", fechaRegistro);
        if (key) params.set("key", key);

        const base = process.env.REACT_APP_TRIALS_API_URL || "";
        const url = `${base}/api/workflow/carpeta/librogobierno?${params.toString()}`;

        const { data } = await axios.get(url);
        console.log(data);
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
        console.error('Error al obtener el libro de gobierno:', error);
        throw error;
    }
};

export const fetchCarpetaSentencia = async (data) => {
    const url = `${process.env.REACT_APP_TRIALS_API_URL} /api/workflow / carpeta / sentencia`;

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
    const url = `${process.env.REACT_APP_TRIALS_API_URL} /api/workflow / carpeta / actualizar - estado`;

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
    const url = `${process.env.REACT_APP_TRIALS_API_URL} /api/workflow / carpeta / expedientes`;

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
    const url = `${process.env.REACT_APP_TRIALS_API_URL} /api/workflow / carpeta / devolver / archivo - judicial`;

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

//función de lisrar con filtros:
export const fetchHistorialRegistrosConFiltros = async ({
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
            params.append("sort", `${mapped},${sort} `); // ej: estatus,asc
        });
    }

    //filtros:
    const { folio, expediente, materia, tipoEntrada, organoJurisdiccional, fechaRegistro, key } = filters || {};

    if (folio) params.set("folio", folio);
    if (expediente) params.set("expediente", expediente);
    if (materia) params.set("materia", materia);
    if (tipoEntrada) params.set("tipoEntrada", tipoEntrada);
    if (organoJurisdiccional) params.set("organoJurisdiccional", organoJurisdiccional);
    if (fechaRegistro) params.set("fechaRegistro", fechaRegistro);

    if (key) params.set("key", key);

    const base = process.env.REACT_APP_TRIALS_API_URL || "";
    const url = `${base}/api/workflow/bandeja/historial?${params.toString()} `;

    const { data } = await axios.get(url, {});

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

}

