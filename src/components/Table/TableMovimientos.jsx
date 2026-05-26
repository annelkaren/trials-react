import { Divider, Paper, Typography } from "@mui/material";
import { DataGrid, getGridStringOperators } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";
import { useCallback, useMemo } from "react";
import TopBar from "./TopBarTables";

function DefaultWrappedCell({ value }) {
  return (
    <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis" }}>
      {value}
    </span>
  );
}

function withResponsiveWidths(columns) {
  return (columns || []).map((column) => {
    if (column?.width || column?.minWidth) return column;

    const isActionColumn = /accion/i.test(column?.field || "") || /accion/i.test(column?.headerName || "");
    const fallbackMinWidth = isActionColumn ? 170 : 150;

    if (column?.flex != null) {
      return { ...column, minWidth: fallbackMinWidth };
    }

    return { ...column, minWidth: fallbackMinWidth, width: fallbackMinWidth };
  });
}

function normalizeFilterModel(model) {
  const normalizedItems = (model?.items || []).map((item) => ({
    id: item?.id,
    field: item?.field,
    operator: item?.operator,
    value: item?.value ?? "",
  }));

  return { ...model, items: normalizedItems };
}

const DATE_TYPES = new Set(["date", "dateTime", "fecha"]);
const CONTAINS_ONLY = getGridStringOperators().filter((op) => op.value === "contains");
const EMPTY_SELECTION = { type: "include", ids: new Set() };

const deferStateUpdate = (fn) => {
  if (typeof queueMicrotask === "function") {
    queueMicrotask(fn);
    return;
  }

  setTimeout(fn, 0);
};

function toV8SelectionModel(model) {
  if (!model || (Array.isArray(model) && model.length === 0)) return EMPTY_SELECTION;
  if (Array.isArray(model)) return { type: "include", ids: new Set(model) };
  return model;
}

function fromV8SelectionModel(v8model) {
  if (!v8model || v8model.type === "exclude") return [];
  return [...(v8model.ids ?? [])];
}

const TableMovimientos = ({
  titleTable,
  onRefresh,
  q, setQ,
  rows,
  rowCount,
  loading,
  getRowId,
  paginationModel,
  onPaginationModelChange,
  sortModel, setSortModel,
  filterModel, setFilterModel,
  errorFetch,
  columns,
  actionsTopBar = [],
  enableRowSelection = false,
  rowSelectionModel,
  onRowSelectionModelChange,
  onRowClick,
  typeCursor = "default",
  clientSide = false,
  isRowSelectable,
}) => {
  const localeTextES = esES.components.MuiDataGrid.defaultProps.localeText;

  const builtColumns = useMemo(() => {
    const safeColumns = Array.isArray(columns) ? [...columns] : [];

    return withResponsiveWidths(safeColumns).map((column) => {
      const shouldInjectContains =
        column.filterable !== false &&
        !DATE_TYPES.has(column.type) &&
        !column.filterOperators;

      const columnWithOperator = shouldInjectContains
        ? { ...column, filterOperators: CONTAINS_ONLY }
        : column;

      if (
        !columnWithOperator.renderCell &&
        !columnWithOperator.valueGetter &&
        !columnWithOperator.renderEditCell
      ) {
        return {
          ...columnWithOperator,
          renderCell: (params) => <DefaultWrappedCell value={params.value} />,
        };
      }

      return columnWithOperator;
    });
  }, [columns]);

  if (import.meta.env.NODE_ENV !== "production") {
    if (!Array.isArray(columns) || columns.length === 0) {
      console.warn("TableMovimientos: `columns` es requerida y debe ser un arreglo no vacio.");
    }

    if ((q === undefined || q === null) !== (typeof setQ !== "function")) {
      console.warn("TableMovimientos: para buscador consistente, envia ambos `q` y `setQ`, o ninguno.");
    }

    if (enableRowSelection && (typeof onRowSelectionModelChange !== "function" || !Array.isArray(rowSelectionModel))) {
      console.warn("TableMovimientos: con `enableRowSelection`, envia `rowSelectionModel` (array) y `onRowSelectionModelChange` (funcion).");
    }
  }

  const handleSortModelChange = useCallback((model) => {
    if (typeof setSortModel !== "function") return;

    const currentModel = JSON.stringify(sortModel ?? []);
    const nextModel = JSON.stringify(model ?? []);
    if (currentModel === nextModel) return;

    deferStateUpdate(() => {
      setSortModel(model);
      if (typeof onPaginationModelChange === "function") {
        onPaginationModelChange({ ...paginationModel, page: 0 });
      }
    });
  }, [paginationModel, onPaginationModelChange, setSortModel, sortModel]);

  const handleFilterModelChange = useCallback((model) => {
    if (typeof setFilterModel !== "function") return;

    const prevNormalized = normalizeFilterModel(filterModel);
    const nextNormalized = normalizeFilterModel(model);
    if (JSON.stringify(prevNormalized) === JSON.stringify(nextNormalized)) return;

    deferStateUpdate(() => {
      setFilterModel(model);
      if (typeof onPaginationModelChange === "function") {
        onPaginationModelChange({ ...paginationModel, page: 0 });
      }
    });
  }, [filterModel, paginationModel, onPaginationModelChange, setFilterModel]);

  return (
    <Paper sx={{ p: 2 }}>
      <TopBar title={titleTable} onRefresh={onRefresh} q={q} setQ={setQ} actions={actionsTopBar} />
      <Divider sx={{ mb: 2 }} />

      <Paper sx={{ height: "60vh", width: "100%", mb: 2, overflow: "hidden" }}>
        <DataGrid
          rows={rows}
          columns={builtColumns}
          localeText={localeTextES}
          {...(!clientSide && { rowCount })}
          loading={loading}
          getRowId={getRowId || ((row) => row.movimientoId || row.id)}
          paginationMode={clientSide ? "client" : "server"}
          sortingMode={clientSide ? "client" : "server"}
          filterMode={clientSide ? "client" : "server"}
          paginationModel={paginationModel ?? { page: 0, pageSize: 25 }}
          onPaginationModelChange={onPaginationModelChange}
          pageSizeOptions={[5, 10, 20, 25, 50]}
          isRowSelectable={isRowSelectable}
          sortModel={sortModel}
          onSortModelChange={handleSortModelChange}
          filterModel={filterModel}
          onFilterModelChange={handleFilterModelChange}
          checkboxSelection={enableRowSelection}
          disableRowSelectionOnClick={enableRowSelection}
          rowSelectionModel={enableRowSelection ? toV8SelectionModel(rowSelectionModel) : EMPTY_SELECTION}
          onRowSelectionModelChange={
            enableRowSelection && typeof onRowSelectionModelChange === "function"
              ? (v8model) => onRowSelectionModelChange(fromV8SelectionModel(v8model))
              : undefined
          }
          onRowClick={(params) => {
            if (onRowClick) onRowClick(params);
          }}
          sx={{
            borderRadius: 2,
            border: "none",
            overflow: "hidden",
            "& .MuiDataGrid-row": {
              cursor: typeCursor,
            },
          }}
          rowHeight={72}
        />
      </Paper>

      {errorFetch && (
        <Typography variant="body2" color="error" sx={{ mt: 1 }}>
          {errorFetch}
        </Typography>
      )}
    </Paper>
  );
};

export default TableMovimientos;
