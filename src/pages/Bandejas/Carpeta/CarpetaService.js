import axios from "axios"; 
const SORT_FIELD_MAP = {
  expediente: "expediente",
  folio: "folio",
  materia: "materia",
  tipoEntrada: "tipoEntrada",
  organoJurisdiccional: "organoJurisdiccional",
  fechaRegistro: "fechaRegistro"
}
const urlCarpeta = process.env.REACT_APP_TRIALS_API_URL + `/api/workflow/bandeja/historial`;



export const findAllHistorialRegistroOficialias = async (token, page = 0, size = 10, searchQuery) => { 
    try {
        const sort = 'fechaAsignacion,desc';
        const params = { sort, page, size };

       
        if (searchQuery) {
            params.key  = searchQuery; 
        }

        const response = await axios.get(urlCarpeta, { 
            headers: { Authorization: `Bearer ${token}` },
            params
        });
        return response.data;
    } catch (error) {
        console.error('Error al obtener el historial de registros:', error);
        throw error;
    }
};

//función de lisrar con filtros:
export const fetchHistorialRegistrosConFiltros = async({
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

  //filtros:
  const {folio, expediente, materia, tipoEntrada, organoJurisdiccional, fechaRegistro, key } = filters || {};

  if (folio) params.set("folio", folio);
  if (expediente) params.set("expediente", expediente);
  if(materia) params.set("materia", materia);
  if(tipoEntrada) params.set("tipoEntrada", tipoEntrada);
  if(organoJurisdiccional) params.set("organoJurisdiccional", organoJurisdiccional);
  if(fechaRegistro) params.set("fechaRegistro", fechaRegistro);
 
  if (key) params.set("key", key);

  const base = process.env.REACT_APP_TRIALS_API_URL || "";
  const url = `${base}/api/workflow/bandeja/historial?${params.toString()}`;

  const { data } = await axios.get(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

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

