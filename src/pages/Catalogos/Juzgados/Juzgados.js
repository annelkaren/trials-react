import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Tooltip } from "@mui/material";
import { useNavigate } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import { fetchJuzgados, deleteJuzgado, updateStatus } from "shared/services/JuzgadosService";
import ButtonAdd from "../../../components/Button/ButtonAdd";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";

const Juzgados = () => {
  const [rows, setRows] = useState([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorFetch, setErrorFetch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortModel, setSortModel] = useState([]);
  const [filterModel, setFilterModel] = useState({ items: [] });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [itemToDelete, setItemToDelete] = useState(null);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const gridFilterMapping = useMemo(() => ({
    nombre: "nombre",
    materia: "materia.nombre",
    estado: "estado"
  }), []);

  const loadList = async () => {
    setLoading(true);
    setErrorFetch("");

    try {
      const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
      const { rows: fetchedRows, total } = await fetchJuzgados({
        page,
        pageSize,
        sortModel,
        filters: {
          ...serverFiltersFromGrid
        }
      });

      setRows(fetchedRows || []);
      setRowCount(total);
    } catch (error) {
      console.error("Error cargando la lista:", error);
      setErrorFetch("No fue posible cargar juzgados.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, sortModel, filterModel]);

  const handleDelete = (id) => {
    setDialogMessage("El registro seleccionado será permanentemente eliminado del sistema.");
    setItemToDelete(id);
    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) {
      setDialogOpen(false);
      return;
    }

    try {
      await deleteJuzgado(itemToDelete);
      showSnackbar("Registro eliminado con éxito", "success", "Éxito");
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

  const handleUpdateStatus = async (item) => {
    const nuevoEstadoVal = item.estado === 'ACTIVE' ? 0 : 1;
    const mensajeAccion = item.estado === 'ACTIVE' ? 'desactivado' : 'activado';

    try {
      await updateStatus(item.id, nuevoEstadoVal);
      showSnackbar(`Registro ${mensajeAccion} con éxito`, 'success', "Éxito");
      loadList();
    } catch (error) {
      showSnackbar(`Error al ${mensajeAccion} el registro`, "error", "Error");
    }
  };

  const handleCloseDialog = () => setDialogOpen(false);

  const handleRefresh = () => {
    setPage(0);
    loadList();
  };

  const handleEdit = useCallback((item) => {
    navigate(`/api/core/juzgados/${item.id}/editar-juzgado`, { state: { juzgado: item } });
  }, [navigate]);

  const columns = useMemo(
    () => [
      { field: "nombre", headerName: "Nombre", flex: 1, minWidth: 150 },
      {
        field: "materia",
        headerName: "Materia",
        flex: 1,
        minWidth: 150,
        valueGetter: (params) => params.row?.materia?.nombre || "N/A"
      },
      {
        field: "estado",
        headerName: "Estatus",
        flex: 0.8,
        minWidth: 120,
        valueGetter: (params) => (params?.row?.estado === "ACTIVE" ? "Activo" : "Inactivo"),
      },
      {
        field: "acciones",
        headerName: "Acciones",
        sortable: false,
        filterable: false,
        minWidth: 160,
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
            <Tooltip title={params.row.estado === "ACTIVE" ? "Desactivar" : "Activar"}>
              {params.row.estado === "ACTIVE" ? (
                <ToggleOnIcon
                  className="icon-color"
                  sx={{ cursor: "pointer", color: "green" }}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleUpdateStatus(params.row);
                  }}
                />
              ) : (
                <ToggleOffIcon
                  className="icon-color"
                  sx={{ cursor: "pointer", color: "gray" }}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleUpdateStatus(params.row);
                  }}
                />
              )}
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [handleEdit]
  );

  const actionsTopBar = useMemo(
    () => [
      {
        key: "nuevo-juzgado",
        render: () => <ButtonAdd onClick={() => navigate("/api/core/juzgados/crear_juzgado")} />,
      },
    ],
    [navigate]
  );

  return (
    <>
      <TableMovimientos
        titleTable="Órganos jurisdiccionales"
        onRefresh={handleRefresh}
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
        title={"¿Eliminar el juzgado?"}
        message={dialogMessage}
        btnLeft={"No, cancelar"}
        btnRight={"Si, eliminar"}
      />
    </>
  );
};

export default Juzgados;
