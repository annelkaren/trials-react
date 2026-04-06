import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import TableMovimientos from "../../../../components/Table/TableMovimientos";
import { useMemo } from "react";
import { Tooltip } from "@mui/material";
import { getBaseMovimientosColumns } from "../../../../components/Table/tableLegacyColumns";

const BandejaSalidaTable = ({
  // datos
  rows,
  rowCount,
  loading,
  error, 

  // params server-side
  page,
  pageSize,
  sortModel,
  filterModel,
  q,

  // handlers (del padre)
  onPageChange,
  onPageSizeChange,
  onSortModelChange,
  onFilterModelChange,
  onSearchChange, // setQ
  onRefresh,      // loadData del padre

  // selección & carrito (controlado por el padre)
  selectionModel,
  onSelectionModelChange,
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
      disabled: !selectionModel?.length,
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

      // server-side params (TableMovimientos espera setters directos)
      page={page}
      setPage={onPageChange}
      pageSize={pageSize}
      setPageSize={onPageSizeChange}
      sortModel={sortModel}
      setSortModel={onSortModelChange}
      filterModel={filterModel}
      setFilterModel={onFilterModelChange}

      // selección
      enableRowSelection
      selectionModel={selectionModel}
      setSelectionModel={onSelectionModelChange}

    />
  );
};

export default BandejaSalidaTable;


