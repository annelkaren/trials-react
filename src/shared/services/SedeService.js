import axios from "@/api/axiosConfig";
import { buildPagedParams, parsePagedResponse } from "@/shared/utils/buildPagedRequest";
const base = import.meta.env.REACT_APP_TRIALS_API_URL;

// Base común: gridFilterMapping del DataGrid (keys = field de columnas)
const FILTER_MAPPING = {
    nombre: "nombre",
    direccion: "direccion",  // Filtro usa "direccion"
    telefono: "telefono",
    estado: "estatus"        // Frontend "estado" → Backend "estatus"
};

// SORT_FIELD_MAP heredando la base y sobrescribiendo solo lo diferente
const SORT_FIELD_MAP = {
    ...FILTER_MAPPING,       // Hereda configuración de filtro
    direccion: "domicilio.calle",  // Sort usa nested path (distinto de filter)
    estatus: "estatus"       // Sort key es "estatus" (distinto de filter key "estado")
};

// Objeto centralizado con ambas configuraciones
const GRID_CONFIG = {
    filterMapping: FILTER_MAPPING,
    sortFieldMap: SORT_FIELD_MAP
};

export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
    const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: GRID_CONFIG.sortFieldMap });
    const { data } = await axios.get(`${base}/api/core/sedes?${params.toString()}`);
    return parsePagedResponse(data, page, pageSize);
};

export const create = async (data, photo) => {
    try {
        const formData = new FormData();
        formData.append('sede', new Blob([JSON.stringify(data)], { type: 'application/json' }));
        if (photo) formData.append('photo', photo);

        const response = await axios.post(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/sedes`, formData);

        return response.data;
    } catch (error) {
        console.error('Error al agregar el registro:', error);
        throw error;
    }
};


// photo: File = nueva foto | null = sin cambio | false = eliminar foto
export const update = async (data, photo) => {
    try {
        const formData = new FormData();
        formData.append('sede', new Blob([JSON.stringify(data)], { type: 'application/json' }));
        if (photo instanceof File) {
            formData.append('photo', photo);
        } else if (photo === false) {
            formData.append('photo', new Blob([], { type: 'image/png' }));
        }
        // photo === null → no se agrega la parte → backend preserva la existente

        const response = await axios.put(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/sedes`, formData);
        return response.data;
    } catch (error) {
        console.error('Error al actualizar el registro:', error);
        throw error;
    }
};

export const remove = async (id) => {
    try {
        const response = await axios.delete(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/sedes/${id}`, {

        });

        return response.data;
    } catch (error) {
        console.error('Error al eliminar el registro:', error);
        throw error;
    }
};

export const fetchById = async (id) => {
    try {
        const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/sedes/${id}`, {

        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener el registro:', error);
        throw error;
    }
};

export const fetchSedesDomicilio = async (page = 0, size = 25, sort = '') => {
    try {
        const response = await axios.get(`${import.meta.env.REACT_APP_TRIALS_API_URL}/api/core/sedes/domicilios`, {
            params: {
                page,
                size,
                sort,
            },
        });

        return response.data;
    } catch (error) {
        console.error('Error al listar los Domicilios de las Sedes:', error.response?.status, error.message);
        throw error;
    }
};

// Exportar GRID_CONFIG para que las páginas lo importen
export { GRID_CONFIG };
