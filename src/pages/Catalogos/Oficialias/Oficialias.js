import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Tooltip } from "@mui/material";
import { useNavigate } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { fetchOficialias, deleteOficialia, updateOficialia } from "shared/services/OficialiasService";
import ButtonAdd from "../../../components/Button/ButtonAdd";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";
import useDebounce from "../../../hooks/useDebounce";
import { buildSelectEnumOperator } from "components/Table/filtersCustom/operators/selectEnumOperator";

const Oficialias = () => {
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
    materia: "materia",
    direccion: "direccion",
    tipo: "tipo",
    juzgado: "juzgado",
    estatus: "estatus"
  }), []);

  const loadList = useCallback(async () => {
    setLoading(true);
    setErrorFetch("");

    try {
      const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
      const { rows: fetchedRows, total } = await fetchOficialias({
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
      setErrorFetch("No fue posible cargar oficialías.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const handleDelete = (oficialia) => {
    // Lógica especial de Oficialías: si tiene materias o juzgado, solo cambia estado
    const hasAssociations = (Array.isArray(oficialia.materiaId) && oficialia.materiaId.length > 0) || oficialia.juzgadoId !== null;

    if (hasAssociations) {
      const nuevoEstado = oficialia.estado === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      const mensajeAccion = nuevoEstado === 'ACTIVE' ? 'activar' : 'desactivar';
      setDialogMessage(`El registro será ${mensajeAccion === 'activar' ? 'activado' : 'desactivado'} en el sistema.`);
      setItemToDelete({ ...oficialia, action: 'toggleStatus', nuevoEstado });
    } else {
      setDialogMessage("El registro seleccionado será permanentemente eliminado del sistema.");
      setItemToDelete({ ...oficialia, action: 'delete' });
    }

    setDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) {
      setDialogOpen(false);
      return;
    }

    try {
      if (itemToDelete.action === 'toggleStatus') {
        const { id, nombre, responsable, tipoId, sedeId, juzgadoId, materiaId, nuevoEstado } = itemToDelete;
        const ids = (materiaId || []).filter(mId => mId !== null).map(mId => ({ id: mId }));

        await updateOficialia({
          id,
          nombre,
          responsable,
          estado: nuevoEstado,
          tipoOficialia: { id: tipoId },
          sede: { id: sedeId },
          juzgado: { id: juzgadoId },
          audit: {},
          materia: ids
        });
        showSnackbar(`Registro ${nuevoEstado === 'ACTIVE' ? 'activado' : 'desactivado'} con éxito`, "success", "Éxito");
      } else {
        await deleteOficialia(itemToDelete.id);
        showSnackbar("Registro eliminado con éxito", "success", "Éxito");
      }
      await loadList();
    } catch (error) {
      console.error("Error en acción de eliminación/estado:", error);
      showSnackbar("No fue posible realizar la acción solicitada", "error", "Error");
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
    navigate(`/api/core/oficialias/${item.id}/editar-oficialia`, { state: { oficialia: item } });
  }, [navigate]);

  const columns = useMemo(
    () => [
      { field: "nombre", headerName: "Nombre", flex: 1, minWidth: 180 },
      { field: "materiaNombres", headerName: "Materias", flex: 1.5, minWidth: 250, sortable: false },
      { field: "tipoOficialiaNombre", headerName: "Tipo", flex: 0.8, minWidth: 140 },
      { field: "juzgadoNombre", headerName: "Juzgado", flex: 0.8, minWidth: 140, sortable: false },
      {
        field: "estado",
        headerName: "Estatus",
        flex: 0.7,
        minWidth: 110,
        filterOperators: [
          buildSelectEnumOperator([
            { label: "Activo", value: "ACTIVE" },
            { label: "Inactivo", value: "INACTIVE" },
          ]),
        ],
        valueGetter: (params) => (params?.row?.estado === "ACTIVE" ? "Activo" : "Inactivo"),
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
            <Tooltip title={params.row.estado === "ACTIVE" ? "Desactivar/Eliminar" : "Activar"}>
              <DeleteIcon
                className="icon-color"
                sx={{ cursor: "pointer" }}
                onClick={(event) => {
                  event.stopPropagation();
                  handleDelete(params.row);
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
        key: "nueva-oficialia",
        render: () => <ButtonAdd onClick={() => navigate("/api/core/oficialias/crear_oficialia")} />,
      },
    ],
    [navigate]
  );

  return (
    <>
      <TableMovimientos
        titleTable="Oficialías"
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
        title={"Confirmar acción"}
        message={dialogMessage}
        btnLeft={"No, cancelar"}
        btnRight={"Si, confirmar"}
      />
    </>
  );
};

export default Oficialias;
