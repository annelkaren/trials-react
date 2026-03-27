// TableMovimientos.jsx
import { Divider, Paper, Typography } from "@mui/material";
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

// Utilidades para inserción
function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}

/**
 * Resuelve una especificación de inserción contra un arreglo "colsRef".
 * Formatos de spec soportados:
 *  - { at: number, columns: Column[] }
 *  - { anchorField: 'folio', position: 'before'|'after', columns: Column[] }
 * Si no encuentra anchorField, inserta al final del arreglo de referencia.
 */
function resolveAddSpec(spec, colsRef) {
  const columns = spec?.columns ?? (spec?.column ? [spec.column] : []);
  if (!columns?.length) return null;

  let index;
  if (typeof spec?.at === "number") {
    index = spec.at;
  } else if (spec?.anchorField) {
    const anchorIdx = colsRef.findIndex((c) => c.field === spec.anchorField);
    if (anchorIdx === -1) {
      index = colsRef.length;
    } else {
      index = spec.position === "before" ? anchorIdx : anchorIdx + 1;
    }
  } else {
    index = colsRef.length;
  }
  return { index, columns };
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
  const normalizedItems = (model?.items || []).map((it) => ({
    id: it?.id,
    columnField: it?.columnField,
    operatorValue: it?.operatorValue,
    value: it?.value ?? "",
  }));

  return { ...model, items: normalizedItems };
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

  // === COLUMNAS DINÁMICAS ===
  // NOTA: "legacy columns" viven dentro de este componente (baseColumns).
  prependColumns = [],
  extraColumns = [],
  addColumns = [],
  actionColumn,
  baseColumnsOptions = {},
  useLegacyBaseColumns = true,

  // Si pasa "columns", se usan tal cual (override total)
  columns: legacyColumns,

  // acciones adicionales del toolbar
  actionsTopBar = [],

  // Selección opcional
  enableRowSelection = false,
  selectionModel,
  setSelectionModel,

  // Click en fila
  onRowClick,

  //estilos dinamicos
  typeCursor = "default",
}) => {
  // 1) columnas base ("legacy") internas
  const baseColumns = useMemo(() => {
    if (!useLegacyBaseColumns) return [];

    const c = [
      { field: "folio", headerName: "Folio", minWidth: 90, flex: 0.6, filterable: true },
      { field: "expediente", headerName: "Expediente", filterable: true, minWidth: 150, flex: 1 },
      { field: "materia", headerName: "Materia", filterable: true, minWidth: 140, flex: 1 },
      { field: "tipoEntrada", headerName: "Tipo de entrada", filterable: true, minWidth: 160, flex: 1 },
      { field: "organoJurisdiccional", headerName: "Organo jurisdiccional", filterable: true, minWidth: 220, flex: 1.4 },
      {
        field: "fechaRegistro",
        headerName: "Fecha y hora",
        filterable: true,
        minWidth: 170, flex: 1,
        renderCell: (params) => <>{new Date(params.row.fechaRegistro).toLocaleString()}</>,
      },
    ];

    // overrides puntuales: baseColumnsOptions['folio'] = { width: 120 }
    const withOverrides = c.map((col) => {
      const override = baseColumnsOptions[col.field];
      return override ? { ...col, ...override } : col;
    });

    if (Array.isArray(addColumns) && addColumns.length) {
      // Trabajamos sobre una copia local de las legacy con overrides
      let legacyWithInsertions = [...withOverrides];

      const specs = addColumns
        .map((spec) => resolveAddSpec(spec, legacyWithInsertions))
        .filter(Boolean)
        .sort((a, b) => a.index - b.index);

      let offset = 0;
      for (const spec of specs) {
        const idx = clamp(spec.index + offset, 0, legacyWithInsertions.length);
        legacyWithInsertions.splice(idx, 0, ...spec.columns);
        offset += spec.columns.length;
      }
      return legacyWithInsertions;
    }

    return withOverrides;
  }, [baseColumnsOptions, addColumns, useLegacyBaseColumns]);

  // 2) columna de acciones por defecto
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

  // 3) armado final
  const builtColumns = useMemo(() => {
    // Si pasan columns explícitamente, usamos ese set tal cual
    if (legacyColumns && legacyColumns.length) {
      const overrideColumns = [...legacyColumns];
      const actionCol = actionColumn || defaultActionColumn;
      if (!overrideColumns.some((column) => column?.field === actionCol.field)) {
        overrideColumns.push(actionCol);
      }

      return withResponsiveWidths(overrideColumns).map((c) => {
        if (!c.renderCell && !c.valueGetter && !c.renderEditCell) {
          return {
            ...c,
            renderCell: (params) => <DefaultWrappedCell value={params.value} />,
          };
        }
        return c;
      });
    }

    // Orden final:
    //   [prependColumns] + [baseColumns (+ addColumns aplicadas)] + [extraColumns] + [actionColumn/default]
    const cols = [
      ...prependColumns,
      ...baseColumns,
      ...extraColumns,
      actionColumn || defaultActionColumn,
    ];

    // Asegurar render por defecto donde falte (evita strings larguísimos sin truncar)
    return withResponsiveWidths(cols).map((c) => {
      if (!c.renderCell && !c.valueGetter && !c.renderEditCell) {
        return {
          ...c,
          renderCell: (params) => <DefaultWrappedCell value={params.value} />,
        };
      }
      return c;
    });
  }, [legacyColumns, prependColumns, baseColumns, extraColumns, actionColumn, defaultActionColumn]);

  // Handlers DataGrid
  const handlePageChange = (newPage) => {
    if (typeof setPage === "function") setPage(newPage);
  };

  const handlePageSizeChange = (newSize) => {
    if (typeof setPageSize === "function") setPageSize(newSize);
  };

  const handleSortModelChange = (m) => {
    if (typeof setSortModel === "function") {
      setSortModel(m);
      if (typeof setPage === "function") setPage(0);
    }
  };

  const handleFilterModelChange = (m) => {
    if (typeof setFilterModel === "function") {
      const prevNormalized = normalizeFilterModel(filterModel);
      const nextNormalized = normalizeFilterModel(m);
      if (JSON.stringify(prevNormalized) === JSON.stringify(nextNormalized)) return;

      setFilterModel(m);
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

      <Paper sx={{ height: "60vh", width: "100%", mb: 2, overflow: 'hidden' }}>
        <DataGrid
          rows={rows}
          columns={builtColumns}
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
            border: 'none',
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
              color: "inherit"
            },
            // 🔹 Checkbox filas
            "& .MuiCheckbox-root": {
              color: (theme) => theme.palette.text.secondary, 
            },
            "& .MuiCheckbox-root.Mui-checked": {
              color: 'primary.main', 
            },
            // 🔹 Checkbox del header
            "& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root": {
              color: 'inherit', 
            },
            "& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root.Mui-checked": {
              color: 'primary.main', 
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

