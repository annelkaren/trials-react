import { Divider, Paper, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { esES } from "@mui/x-data-grid/locales";
import { useMemo } from "react";
import TopBar from "./TopBarTables";
import { buildLegacyBaseColumns } from "./tableLegacyColumns";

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

const TableMovimientos = ({
  titleTable,
  onRefresh,
  q,
  setQ,
  rows,
  rowCount,
  loading,
  getRowId,
  page,
  setPage,
  pageSize,
  setPageSize,
  sortModel,
  setSortModel,
  filterModel,
  setFilterModel,
  errorFetch,
  prependColumns = [],
  extraColumns = [],
  addColumns = [],
  actionColumn,
  baseColumnsOptions = {},
  useLegacyBaseColumns = true,
  columns: legacyColumns,
  actionsTopBar = [],
  enableRowSelection = false,
  selectionModel,
  setSelectionModel,
  onRowClick,
  typeCursor = "default",
}) => {
  const localeTextES = esES.components.MuiDataGrid.defaultProps.localeText;

  const baseColumns = useMemo(
    () =>
      buildLegacyBaseColumns({
        useLegacyBaseColumns,
        baseColumnsOptions,
        addColumns,
      }),
    [baseColumnsOptions, addColumns, useLegacyBaseColumns]
  );

  const defaultActionColumn = useMemo(
    () => ({
      field: "acciones",
      headerName: "Acciones",
      sortable: false,
      filterable: false,
      flex: 1,
      renderCell: () => null,
    }),
    []
  );

  const builtColumns = useMemo(() => {
    if (legacyColumns && legacyColumns.length) {
      const overrideColumns = [...legacyColumns];
      const actionCol = actionColumn || defaultActionColumn;
      if (!overrideColumns.some((column) => column?.field === actionCol.field)) {
        overrideColumns.push(actionCol);
      }

      return withResponsiveWidths(overrideColumns).map((column) => {
        if (!column.renderCell && !column.valueGetter && !column.renderEditCell) {
          return {
            ...column,
            renderCell: (params) => <DefaultWrappedCell value={params.value} />,
          };
        }
        return column;
      });
    }

    const columns = [...prependColumns, ...baseColumns, ...extraColumns, actionColumn || defaultActionColumn];

    return withResponsiveWidths(columns).map((column) => {
      if (!column.renderCell && !column.valueGetter && !column.renderEditCell) {
        return {
          ...column,
          renderCell: (params) => <DefaultWrappedCell value={params.value} />,
        };
      }
      return column;
    });
  }, [legacyColumns, prependColumns, baseColumns, extraColumns, actionColumn, defaultActionColumn]);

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
          rowCount={rowCount}
          loading={loading}
          getRowId={getRowId || ((row) => row.movimientoId || row.id)}
          paginationMode="server"
          sortingMode="server"
          filterMode="server"
          page={page}
          onPageChange={handlePageChange}
          pageSize={pageSize}
          onPageSizeChange={handlePageSizeChange}
          rowsPerPageOptions={[5, 10, 20, 25, 50]}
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
