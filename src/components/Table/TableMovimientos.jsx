// TableMovimientos.jsx
import { Box, Divider, Paper, Typography } from "@mui/material";
import TopBar from "./TopBarTables";
import { DataGrid } from "@mui/x-data-grid";
import { useMemo } from "react";

function DefaultWrappedCell({ value }) {
  return (
    <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis" }}>
      {value}
    </span>
  );
}

const TableMovimientos = ({
  // UI / búsqueda
  titleTable,
  onRefresh,
  q,
  setQ,

  // DataGrid
  rows,
  rowCount,
  loading,
  getRowId,

  // server-side
  page,
  setPage,
  pageSize,
  setPageSize,
  sortModel,
  setSortModel,
  filterModel,
  setFilterModel,

  // error
  errorFetch,

  // === COLUMNAS DINAMICAS ===

  prependColumns = [],
  extraColumns = [],
  actionColumn,
  baseColumnsOptions = {},

  // si pasa columns, se usan tal cual
  columns: legacyColumns,

  //acciones adicionales del toolbar
  actionsTopBar = [],
  enableRowSelection = false,
  selectionModel,
  setSelectionModel
}) => {
  // 1) columnas base comunes
  const baseColumns = useMemo(() => {
    const c = [
      { field: "folio", headerName: "Folio", filterable: true, width: 100 },
      { field: "expediente", headerName: "Expediente", filterable: true, flex: 1 },
      { field: "materia", headerName: "Materia", filterable: true, flex: 1 },
      { field: "tipoEntrada", headerName: "Tipo de entrada", filterable: true },
      {
        field: "organoJurisdiccional",
        headerName: "Organo jurisdiccional",
        filterable: true,
        flex: 1,
        renderCell: (params) => <DefaultWrappedCell value={params.value} />,
      },
      {
        field: "fechaRegistro",
        headerName: "Fecha y hora",
        filterable: true,
        flex: 1,
        renderCell: (params) => <>{new Date(params.row.fechaRegistro).toLocaleString()}</>,
      },
    ];

    // overrides puntuales: baseColumnsOptions['folio'] = { width: 120 }
    return c.map((col) => {
      const override = baseColumnsOptions[col.field];
      return override ? { ...col, ...override } : col;
    });
  }, [baseColumnsOptions]);

  // 2) columna de acciones por defecto
  const defaultActionColumn = useMemo(() => ({
    field: "acciones",
    headerName: "Acciones",
    sortable: false,
    filterable: false,
    flex: 1,
    renderCell: () => null,
  }), []);

  // 3) armado final 
  const builtColumns = useMemo(() => {
    if (legacyColumns && legacyColumns.length) return legacyColumns;
    return [
      ...prependColumns,
      ...baseColumns,
      ...extraColumns,
      actionColumn || defaultActionColumn,
    ];
  }, [legacyColumns, prependColumns, baseColumns, extraColumns, actionColumn, defaultActionColumn]);

  return (
    <Paper elevation={2} sx={{ p: 2 }}>
      <TopBar title={titleTable} onRefresh={onRefresh} q={q} setQ={setQ} actions={actionsTopBar} />
      <Divider sx={{ mb: 2 }} />

      <Box sx={{ height: 580, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={builtColumns}
          rowCount={rowCount}
          loading={loading}
          getRowId={getRowId || ((row) => row.movimientoId)}

          paginationMode="server"
          sortingMode="server"
          filterMode="server"

          page={page}
          onPageChange={(newPage) => setPage(newPage)}
          pageSize={pageSize}
          onPageSizeChange={(newSize) => setPageSize(newSize)}
          rowsPerPageOptions={[1, 2, 3, 10, 20, 50]}

          sortModel={sortModel}
          onSortModelChange={(m) => {
            setSortModel(m);
            setPage(0);
          }}

          filterModel={filterModel}
          onFilterModelChange={(m) => {
            setFilterModel(m);
            setPage(0);
          }}

          checkboxSelection={enableRowSelection}
          disableSelectionOnClick={enableRowSelection}
          selectionModel={enableRowSelection ? selectionModel : []}
          onSelectionModelChange={
            enableRowSelection && typeof setSelectionModel === 'function'
              ? (newModel) => setSelectionModel(newModel)
              : undefined
          }

          showToolbar



          sx={{
            borderRadius: 2,
            boxShadow: "0 3px 20px rgba(0,0,0,0.06)",
            "& .MuiDataGrid-columnHeaders": {
              bgcolor: "#5E5E68",
              color: "#fff",
              fontWeight: 700,
              borderTopLeftRadius: 10,
              borderTopRightRadius: 10,
            },
            "& .MuiDataGrid-iconSeparator": { display: "none" },
            "& .MuiDataGrid-columnHeader, & .MuiDataGrid-cell": {
              borderBottom: "1px solid #eee",
            },
            "& .MuiDataGrid-row:nth-of-type(odd)": {
              backgroundColor: "#FAFAFC",
            },
            "& .MuiDataGrid-footerContainer": {
              borderTop: "none",
              backgroundColor: "#fff",
            },
          }}
          rowHeight={72}
        />
      </Box>

      {errorFetch && (
        <Typography variant="body2" color="error" sx={{ mt: 1 }}>
          {errorFetch} 😞
        </Typography>
      )}
    </Paper>
  );
};

export default TableMovimientos;