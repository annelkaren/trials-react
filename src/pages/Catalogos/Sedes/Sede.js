import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Tooltip } from "@mui/material";
import { useNavigate } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { findAll, remove } from "shared/services/SedeService";
import ButtonAdd from "../../../components/Button/ButtonAdd";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";
import useDebounce from "../../../hooks/useDebounce";
import { buildSelectEnumOperator } from "components/Table/filtersCustom/operators/selectEnumOperator";

const Sede = () => {
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorFetch, setErrorFetch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortModel, setSortModel] = useState([{ field: "nombre", sort: "asc" }]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [q, setQ] = useState("");
  const debouncedQ = useDebounce(q, 500);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [itemToDelete, setItemToDelete] = useState(null);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const gridFilterMapping = useMemo(() => ({
    nombre: "nombre",
    direccion: "direccion",
    telefono: "telefono",
    estado: "estatus"
  }), []);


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
          key: debouncedQ || undefined,
          ...serverFiltersFromGrid,
        }
      });

      setRows(fetchedRows);
      setRowCount(total);
    } catch (error) {
      console.error("Error cargando la lista:", error);
      setErrorFetch("No fue posible cargar sedes.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const handleDelete = (id) => {
    setDialogMessage("El registro seleccionado sera permanentemente eliminado del sistema.");
    setItemToDelete(id);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) {
      setDialogOpen(false);
      return;
    }

    try {
      await remove(itemToDelete);
      showSnackbar("Registro eliminado con exito", "success", "Exito");
      await loadList();
    } catch (error) {
      console.error("Error eliminando registro:", error);
      const errorMessage = error.response?.data?.[0]?.message || "El registro no fue eliminado";
      showSnackbar(errorMessage, "error", "Error");
    } finally {
      setDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const handleCloseDialog = () => setDialogOpen(false);

  const handleRefresh = () => {
    setPage(0);
    loadList();
  };

  const handleEdit = useCallback((item) => {
    navigate(`/api/core/sedes/${item.id}/editar-sede`);
  }, [navigate]);

  const columns = useMemo(
    () => [
      { field: "nombre", headerName: "Nombre", flex: 1, minWidth: 180 },
      {
        field: "direccion",
        headerName: "Dirección",
        flex: 1.6,
        minWidth: 300,
        valueGetter: (params) => {
          const domicilio = params?.row?.domicilio || {};
          return `C. ${domicilio.calle || ""}, No. ${domicilio.exterior || ""}, Col. ${domicilio.colonia || ""}, ${domicilio.estadoRepublica || ""}, CP: ${domicilio.codigoPostal || ""}`;
        },
      },
      { field: "telefono", headerName: "Teléfono", flex: 1, minWidth: 160 },
      {
        field: "estado",
        headerName: "Estatus",
        flex: 1,
        minWidth: 120,
        valueGetter: (params) => (params?.row?.estado === "ACTIVE" ? "Activo" : "Inactivo"),
        filterOperators: [
          buildSelectEnumOperator([
            { label: "Activo", value: "ACTIVE" },
            { label: "Inactivo", value: "INACTIVE" },
          ]),
        ],
      },
      {
        field: "acciones",
        headerName: "Acciones",
        sortable: false,
        filterable: false,
        minWidth: 140,
        renderCell: (params) => (
          <Box display="flex" alignItems="center" justifyContent="center" gap={1} width="100%">
            <Tooltip title="Editar">
              <EditIcon
                className="icon-color"
                sx={{ cursor: "pointer" }}
                onClick={(event) => {
                  event.stopPropagation();
                  handleEdit(params.row);
                }}
              />
            </Tooltip>
            <Tooltip title="Eliminar">
              <DeleteIcon
                className="icon-color"
                sx={{ cursor: "pointer" }}
                onClick={(event) => {
                  event.stopPropagation();
                  handleDelete(params.row.id);
                }}
              />
            </Tooltip>
          </Box>
        ),
      },
    ],
    [handleEdit]
  );

  const actionsTopBar = useMemo(
    () => [
      {
        key: "nueva-sede",
        render: () => <ButtonAdd onClick={() => navigate("/api/core/sedes/crear-sede")} />,
      },
    ],
    [navigate]
  );

  return (
    <>
      <TableMovimientos
        titleTable="Sedes"
        onRefresh={handleRefresh}
        q={q}
        setQ={setQ}
        rows={rows}
        rowCount={rowCount}
        loading={loading}
        page={page}
        setPage={setPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        sortModel={sortModel}
        setSortModel={setSortModel}
        filterModel={filterModel}
        setFilterModel={setFilterModel}
        errorFetch={errorFetch}
        columns={columns}
        actionsTopBar={actionsTopBar}
        getRowId={(row) => row.id}
        onRowClick={(params) => handleEdit(params.row)}
        typeCursor="pointer"
      />


      <ConfirmationDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmDelete}
        title={"Eliminar el registro?"}
        message={dialogMessage}
        btnLeft={"No, cancelar"}
        btnRight={"Si, eliminar"}
      />
    </>
  );
};

export default Sede;