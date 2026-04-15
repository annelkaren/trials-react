import { Divider, Paper, Typography } from "@mui/material";
import { DataGrid, getGridStringOperators } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";
import { useMemo } from "react";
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
    columnField: item?.columnField,
    operatorValue: item?.operatorValue,
    value: item?.value ?? "",
  }));

  return { ...model, items: normalizedItems };
}

const DATE_TYPES = new Set(["date", "dateTime", "fecha"]);
const CONTAINS_ONLY = getGridStringOperators().filter((op) => op.value === "contains");

const TableMovimientos = ({
  titleTable,
  onRefresh,
  q, setQ,
  rows,
  rowCount,
  loading,
  getRowId,
  page, setPage,
  pageSize, setPageSize,
  sortModel, setSortModel,
  filterModel, setFilterModel,
  errorFetch,
  columns,
  actionsTopBar = [],
  enableRowSelection = false,
  selectionModel,
  setSelectionModel,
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

    if (enableRowSelection && (typeof setSelectionModel !== "function" || !Array.isArray(selectionModel))) {
      console.warn("TableMovimientos: con `enableRowSelection`, envia `selectionModel` (array) y `setSelectionModel` (funcion).");
    }
  }

  const handlePageChange = (newPage) => {
    if (typeof setPage === "function") setPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    if (typeof setPageSize === "function") setPageSize(newSize);
  };

  const handleSortModelChange = (model) => {
    if (typeof setSortModel === "function") {
      setSortModel(model);
      if (typeof setPage === "function") setPage(0);
    }
  };

  const handleFilterModelChange = (model) => {
    if (typeof setFilterModel === "function") {
      const prevNormalized = normalizeFilterModel(filterModel);
      const nextNormalized = normalizeFilterModel(model);
      if (JSON.stringify(prevNormalized) === JSON.stringify(nextNormalized)) return;

      setFilterModel(model);
      if (typeof setPage === "function") setPage(0);
    }
  };

  const handleSelectionChange = (newModel) => {
    if (enableRowSelection && typeof setSelectionModel === "function") {
      setSelectionModel(newModel);
    }
  };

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
          {...(!clientSide && {
            page,
            onPageChange: handlePageChange,
            pageSize,
            onPageSizeChange: handlePageSizeChange,
          })}
          rowsPerPageOptions={[5, 10, 20, 25, 50]}
          isRowSelectable={isRowSelectable}
          sortModel={sortModel}
          onSortModelChange={handleSortModelChange}
          filterModel={filterModel}
          onFilterModelChange={handleFilterModelChange}
          checkboxSelection={enableRowSelection}
          disableSelectionOnClick={enableRowSelection}
          selectionModel={enableRowSelection ? selectionModel : []}
          onSelectionModelChange={enableRowSelection ? handleSelectionChange : undefined}
          onRowClick={(params) => {
            if (onRowClick) onRowClick(params);
          }}
          sx={{
            borderRadius: 2,
            border: "none",
            "& .MuiDataGrid-columnHeaders": {
              fontWeight: 700,
              borderTopLeftRadius: 10,
              borderTopRightRadius: 10,
            },
            "& .MuiDataGrid-iconSeparator": { display: "none" },
            "& .MuiDataGrid-columnHeader, & .MuiDataGrid-cell": {
              borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
            },
            "& .MuiDataGrid-row": {
              cursor: typeCursor,
            },
            "& .MuiButtonBase-root": {
              color: "inherit",
            },
            "& .MuiCheckbox-root": {
              color: (theme) => theme.palette.text.secondary,
            },
            "& .MuiCheckbox-root.Mui-checked": {
              color: "primary.main",
            },
            "& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root": {
              color: "inherit",
            },
            "& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root.Mui-checked": {
              color: "primary.main",
            },
            "& .MuiTablePagination-root": {
              color: "inherit",
            },
            "& .MuiIconButton-root": {
              color: "inherit",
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
