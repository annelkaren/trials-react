# Arquitectura DataGrid Server-Side

Patrón estándar para todas las páginas con tabla paginada, filtros y sort server-side.
Stack: MUI DataGrid v5 + Spring Page (backend).

Archivos de referencia canónica:
- Página: `src/pages/Catalogos/Sedes/Sede.js`
- Servicio: `src/shared/services/SedeService.js`
- Referencia con filtro de hora: `src/pages/Catalogos/Bloques/Bloque.js`

---

## 1. Estructura del Service (`XxxService.js`)

```js
import { buildPagedParams, parsePagedResponse } from "shared/utils/buildPagedRequest";

// FILTER_MAPPING: keys = field exacto de la columna en el DataGrid
//                 values = parámetro que espera el backend
const FILTER_MAPPING = {
  nombre:  "nombre",
  estado:  "estatus",           // renombrado: frontend "estado" → backend "estatus"
  direccion: "direccion",
};

// SORT_FIELD_MAP: hereda FILTER_MAPPING y sobreescribe solo campos con path distinto para sort
const SORT_FIELD_MAP = {
  ...FILTER_MAPPING,
  direccion: "domicilio.calle", // sort usa path anidado de Spring Pageable
};

// GRID_CONFIG: objeto centralizado exportado para que la página lo consuma
const GRID_CONFIG = {
  filterMapping: FILTER_MAPPING,
  sortFieldMap:  SORT_FIELD_MAP,
};
export { GRID_CONFIG };

// findAll: único punto de entrada para la lista paginada
export const findAll = async ({ page = 0, pageSize = 25, sortModel = [], filters = {} }) => {
  const params = buildPagedParams({ page, pageSize, sortModel, filters, sortFieldMap: GRID_CONFIG.sortFieldMap });
  const { data } = await axios.get(`${base}/api/core/xxx?${params.toString()}`);
  return parsePagedResponse(data, page, pageSize);
};
```

### Reglas de FILTER_MAPPING vs SORT_FIELD_MAP

| Situación | FILTER_MAPPING | SORT_FIELD_MAP |
|-----------|---------------|----------------|
| Campo plano igual en ambos | `campo: "campo"` | hereda |
| Campo renombrado (frontend ≠ backend) | `estado: "estatus"` | hereda |
| Sort usa path anidado | `direccion: "direccion"` | `direccion: "domicilio.calle"` |
| Sort con key diferente al filter | igual | sobreescribir |

---

## 2. Estado en la Página

```js
const [rows, setRows]             = useState([]);
const [rowCount, setRowCount]     = useState(0);
const [loading, setLoading]       = useState(true);
const [errorFetch, setErrorFetch] = useState("");
const [page, setPage]             = useState(0);
const [pageSize, setPageSize]     = useState(25);
const [sortModel, setSortModel]   = useState([{ field: "nombre", sort: "asc" }]); // o []
const [filterModel, setFilterModel] = useState({ items: [] });
const [q, setQ]                   = useState("");
const debouncedQ                  = useDebounce(q, 500);
// Extras para delete:
const [dialogOpen, setDialogOpen]     = useState(false);
const [dialogMessage, setDialogMessage] = useState("");
const [itemToDelete, setItemToDelete] = useState(null);
```

---

## 3. `loadList` — Función central de carga

```js
const gridFilterMapping = useMemo(() => GRID_CONFIG.filterMapping, []);

const loadList = useCallback(async () => {
  setLoading(true);
  setErrorFetch("");
  try {
    const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
    const { rows: fetchedRows, total } = await findAll({
      page,
      pageSize,
      sortModel,
      filters: {
        key: debouncedQ || undefined,  // búsqueda global
        ...serverFiltersFromGrid,       // filtros por columna
      },
    });
    setRows(fetchedRows);
    setRowCount(total);
  } catch (error) {
    setErrorFetch("No fue posible cargar xxx.");
  } finally {
    setLoading(false);
  }
}, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

useEffect(() => { loadList(); }, [loadList]);
```

---

## 4. Tipos de mapping en `gridFilterMapping` / `FILTER_MAPPING`

| Tipo | Sintaxis | Resultado |
|------|----------|-----------|
| Directo | `nombre: "nombre"` | `?nombre=valor` |
| Renombrado | `estado: "estatus"` | `?estatus=ACTIVE` |
| Fecha rango | `{ type: "dateRange", rangeBuilder: buildDateRangeFromGridItem }` | `?fechaDesde=...&fechaHasta=...` |
| Función custom | `campo: (item) => ({ param: item.value })` | lo que retorne la función |
| Alias objeto | `{ param: "nombreBackend" }` | `?nombreBackend=valor` |

---

## 5. Operadores de filtro personalizados (columnas)

### Enum / Select
```js
import { buildSelectEnumOperator } from "components/Table/filtersCustom/operators/selectEnumOperator";

// En la columna:
filterOperators: [
  buildSelectEnumOperator([
    { label: "Activo",   value: "ACTIVE" },
    { label: "Inactivo", value: "INACTIVE" },
  ]),
],
```

### Hora (HH:mm)
```js
import { timeOperator } from "components/Table/filtersCustom/operators/timeOperator.jsx";

// En la columna:
filterOperators: [timeOperator]
```

### Fecha / Rango de fechas
```js
import { DEFAULT_DATE_FILTER_OPERATORS } from "shared/utils/gridDateFilterUtils";

// En la columna:
type: "dateTime",
filterOperators: DEFAULT_DATE_FILTER_OPERATORS,
```
El mapping en FILTER_MAPPING debe ser `{ type: "dateRange", rangeBuilder: buildDateRangeFromGridItem }`.

---

## 6. Columna `acciones` — patrón estándar

```jsx
{
  field: "acciones",
  headerName: "Acciones",
  sortable: false,
  filterable: false,
  minWidth: 140,
  renderCell: (params) => (
    <Box display="flex" alignItems="center" justifyContent="center" gap={1} width="100%">
      <Tooltip title="Editar">
        <EditIcon className="icon-color" sx={{ cursor: "pointer" }}
          onClick={(e) => { e.stopPropagation(); handleEdit(params.row); }} />
      </Tooltip>
      <Tooltip title="Eliminar">
        <DeleteIcon className="icon-color" sx={{ cursor: "pointer" }}
          onClick={(e) => { e.stopPropagation(); handleDelete(params.row.id); }} />
      </Tooltip>
    </Box>
  ),
},
```

---

## 7. Handlers estándar

```js
// Refresh: siempre resetea página a 0
const handleRefresh = () => { setPage(0); loadList(); };

// Delete con confirmación
const handleDelete = (id) => {
  setDialogMessage("El registro seleccionado sera permanentemente eliminado del sistema.");
  setItemToDelete(id);
  setDialogOpen(true);
};
const handleConfirmDelete = async () => {
  if (!itemToDelete) { setDialogOpen(false); return; }
  try {
    await remove(itemToDelete);
    showSnackbar("Registro eliminado con exito", "success", "Exito");
    await loadList();
  } catch (error) {
    const msg = error.response?.data?.[0]?.message || "El registro no fue eliminado";
    showSnackbar(msg, "error", "Error");
  } finally { setDialogOpen(false); setItemToDelete(null); }
};

// Edit: navega a ruta de edición
const handleEdit = useCallback((item) => {
  navigate(`/api/core/xxx/${item.id}/editar-xxx`);
}, [navigate]);
```

---

## 8. `TableMovimientos` — props estándar

```jsx
<TableMovimientos
  titleTable="Nombre Catálogo"
  onRefresh={handleRefresh}
  q={q} setQ={setQ}
  rows={rows} rowCount={rowCount}
  loading={loading}
  page={page} setPage={setPage}
  pageSize={pageSize} setPageSize={setPageSize}
  sortModel={sortModel} setSortModel={setSortModel}
  filterModel={filterModel} setFilterModel={setFilterModel}
  errorFetch={errorFetch}
  columns={columns}
  actionsTopBar={actionsTopBar}
  getRowId={(row) => row.id}
  onRowClick={(params) => handleEdit(params.row)}
  typeCursor="pointer"
/>
```

---

## 9. Utilities de referencia

| Función | Archivo | Descripción |
|---------|---------|-------------|
| `buildPagedParams()` | `shared/utils/buildPagedRequest.js` | Construye URLSearchParams con page, size, sort, filters |
| `parsePagedResponse()` | `shared/utils/buildPagedRequest.js` | Parsea respuesta Spring Page → `{ rows, total, page, pageSize }` |
| `buildServerFiltersFromGrid()` | `shared/utils/gridServerFilterUtils.js` | Traduce filterModel del DataGrid a parámetros backend |
| `buildDateRangeFromGridItem()` | `shared/utils/gridDateFilterUtils.js` | Construye `fechaDesde`/`fechaHasta` desde un filterItem de fecha |
| `DEFAULT_DATE_FILTER_OPERATORS` | `shared/utils/gridDateFilterUtils.js` | Operadores de fecha listos para usar en columnas tipo dateTime |

---

## 10. Checklist para refactorizar un módulo

- [ ] **Service**: definir `FILTER_MAPPING`, `SORT_FIELD_MAP`, `GRID_CONFIG`, exportarlos
- [ ] **Service `findAll`**: reemplazar construcción manual por `buildPagedParams` + `parsePagedResponse`
- [ ] **Página**: 10 estados estándar (rows, rowCount, loading, errorFetch, page, pageSize, sortModel, filterModel, q, debouncedQ)
- [ ] **Página `gridFilterMapping`**: `useMemo(() => GRID_CONFIG.filterMapping, [])`
- [ ] **Página `loadList`**: patrón `buildServerFiltersFromGrid` + `findAll({ page, pageSize, sortModel, filters })`
- [ ] **Columnas**: `filterOperators` según tipo de dato
- [ ] **`TableMovimientos`**: todas las props estándar
- [ ] **`handleRefresh`**: resetea `page` a 0 antes de recargar
