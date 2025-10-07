import { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Tooltip } from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import AddCartButton from "../../../../components/Button/AddCartButton";

import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";
import TableMovimientos from "../../../../components/Table/TableMovimientos";
import useDebounce from "../../../../hooks/useDebounce";
import { fetchBandejaSalidaConFiltros } from "../../../../shared/services/DocumentoService";

const BandejaSalidaTable = ({
  token,
  setToastOpen,
  cartItems,
  setCartItems,
}) => {
  const [selectionModel, setSelectionModel] = useState([]);

  // Estado de tabla
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // paginación v5
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);

  // orden v5
  const [sortModel, setSortModel] = useState([{ field: 'id', sort: 'desc' }]);

  // filtros del grid v5
  const [filterModel, setFilterModel] = useState({ items: [] });

  // filtros de barra 
  const [q, setQ] = useState('');
  // espera 500 milisegudnos para ejecutar la consulta despues del ultimo tipeo, esto para no saturar a la API con llamados por cada tipeo.
  const debouncedQ = useDebounce(q, 500);
  const { showSnackbar } = useSnackbar();

  const handleSingleAddCarrito = (movid) => {
    const itemToAdd = rows.find((item) => item.movimientoId === movid);
    const exists = cartItems.some((c) => c.movimientoId === movid);
    if (!exists && itemToAdd) setCartItems([...cartItems, itemToAdd]);
  };

  const addToCarrito = () => {
    const selectedItems = rows.filter((r) => selectionModel.includes(r.movimientoId));
    const newItemsToAdd = selectedItems.filter(
      (item) => !cartItems.some((c) => c.movimientoId === item.movimientoId)
    );

    setCartItems([...cartItems, ...newItemsToAdd]);
    setSelectionModel([]); // limpia selección al terminar

    if (newItemsToAdd.length > 0) {
      showSnackbar(`Se agregaron ${newItemsToAdd.length} registros al carrito.`, 'success');
    } else {
      showSnackbar("Ningún registro seleccionado.", 'error');
    }
    setToastOpen(true);
  };

  //  filtra por id
  const remainingItems = rows.filter((item) =>
    !cartItems.some((c) => c.movimientoId === item.movimientoId)
  );

  const buildServerFiltersFromGrid = (model) => {
    const parsed = {};
    (model?.items || []).forEach((it) => {
      const { columnField, value } = it || {};
      if (value == null || value === '') return;

      // mapea columna → parámetro del back
      switch (columnField) {
        case 'folio':
          parsed.folio = value;
          break;
        case 'expediente':
          parsed.expediente = value;
          break;
        case 'materia':
          parsed.materia = value;
          break;
        case 'tipoEntrada':
          parsed.tipoEntrada = value;
          break;
        case 'organoJurisdiccional':
          parsed.organoJurisdiccional = value;
          break;
        case 'fechaRegistro':
          parsed.fechaRegistro = value;
          break;

        default: parsed.q = value;
      }

    });
    return parsed;
  };
  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel);

      const { rows: r, total } = await fetchBandejaSalidaConFiltros({
        token,
        page,
        pageSize,
        sortModel,
        filters: {
          key: debouncedQ || undefined,
          ...serverFiltersFromGrid,
        },
      });

      setRows(r);
      setRowCount(total);
    } catch (e) {
      console.error(e);
      setError('No se pudo cargar la bandeja.');
    } finally {
      setLoading(false);
    }
  }, [token, page, pageSize, sortModel, filterModel, debouncedQ]);

  useEffect(() => { loadData(); }, [loadData]);
  const onRefresh = () => loadData();
  const actionColumn = useMemo(() => ({
    field: "acciones",
    headerName: "Acciones",
    sortable: false,
    filterable: false,
    flex: 1,
    renderCell: (params) => (
      <Tooltip title="Agregar al carrito">
        <AddShoppingCartIcon
          className="icon-color"
          onClick={() => handleSingleAddCarrito(params.row.movimientoId)}
        />
      </Tooltip>
    ),
  }), [rows, cartItems]);


  return (
    <>
      <Box>
        <TableMovimientos
          titleTable={"Bandeja de salida"}
          onRefresh={onRefresh}
          q={q}
          setQ={setQ}
          rows={remainingItems}
          rowCount={remainingItems.length}
          loading={loading}
          getRowId={(row) => row.movimientoId}
          page={page}
          setPage={setPage}
          pageSize={pageSize}
          setPageSize={setPageSize}
          sortModel={sortModel}
          setSortModel={setSortModel}
          filterModel={filterModel}
          setFilterModel={setFilterModel}
          errorFetch={error}
          actionColumn={actionColumn}
          enableRowSelection={true}
          selectionModel={selectionModel}
          setSelectionModel={setSelectionModel}
          actionsTopBar={[
            {
              key: 'custom',
              label: 'Personalizado',
              render: () => (
                <Box display="flex" alignItems="center" sx={{ ml: 1 }}>
                  <AddCartButton onClick={addToCarrito} />
                </Box>
              ),
            },
          ]}
        />
      </Box>
    </>
  );
};

export default BandejaSalidaTable;
