import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import TableMovimientos from "@/components/Table/TableMovimientos";
import { useMemo } from "react";
import { Tooltip } from "@mui/material";
import { getBaseMovimientosColumns } from "@/components/Table/tableLegacyColumns";

const BandejaSalidaTable = ({
  // datos
  rows,
  rowCount,
  loading,
  error,

  // params server-side
  paginationModel,
  sortModel,
  filterModel,
  q,

  // handlers (del padre)
  onPaginationModelChange,
  onSortModelChange,
  onFilterModelChange,
  onSearchChange, // setQ
  onRefresh,      // loadData del padre

  // selección & carrito (controlado por el padre)
  rowSelectionModel,
  onRowSelectionModelChange,
  onAddSelectedToCart,
  onAddSingleToCart,
}) => {
  // Acciones para el TopBarTables (renderizado dentro de TableMovimientos)
  const actionsTopBar = [
    {
      key: "add-to-cart",
      icon: <AddShoppingCartIcon />,
      label: "Agregar seleccionados al carrito",
      onClick: onAddSelectedToCart,
      disabled: !rowSelectionModel?.length,
    },
  ];

  const columns = useMemo(
    () => [
      ...getBaseMovimientosColumns(),
      {
        field: "acciones",
        headerName: "Acciones",
        sortable: false,
        filterable: false,
        flex: 1,
        renderCell: (params) => (
          <Tooltip title="Agregar al carrito">
            <AddShoppingCartIcon
              className="icon-color"
              onClick={() => onAddSingleToCart(params.row.movimientoId)}
            />
          </Tooltip>
        ),
      },
    ],
    [onAddSingleToCart]
  );

  return (
    <TableMovimientos
      // TopBarTables props
      titleTable="Bandeja de salida"
      onRefresh={onRefresh}
      q={q}
      setQ={onSearchChange}
      actionsTopBar={actionsTopBar}

      // DataGrid data
      rows={rows}
      columns={columns}
      rowCount={rowCount}
      loading={loading}
      errorFetch={error}

      // server-side params
      paginationModel={paginationModel}
      onPaginationModelChange={onPaginationModelChange}
      sortModel={sortModel}
      setSortModel={onSortModelChange}
      filterModel={filterModel}
      setFilterModel={onFilterModelChange}

      // selección
      enableRowSelection
      rowSelectionModel={rowSelectionModel}
      onRowSelectionModelChange={onRowSelectionModelChange}

    />
  );
};

export default BandejaSalidaTable;


