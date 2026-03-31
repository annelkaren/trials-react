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

const Oficialias = () => {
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
    domicilio: "domicilio.calle",
    telefono: "telefono"
  }), []);

  const loadList = async () => {
    setLoading(true);
    setErrorFetch("");

    try {
      const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
      const { rows: fetchedRows, total } = await fetchOficialias({
        page,
        pageSize,
        sortModel,
        filters: {
          ...serverFiltersFromGrid
        }
      });

      // Agrupar materias por oficialía (Mantenido de la versión original)
      const groupedRows = (fetchedRows || []).reduce((acc, oficialia) => {
        const { id, materiaNombres, materiaId, domicilio } = oficialia;
        
        // Creamos una representación de dirección legible
        const direccion = domicilio ? `${domicilio.calle || ""} ${domicilio.exterior || ""}, ${domicilio.colonia || ""}` : "";

        if (!acc[id]) {
          acc[id] = {
            ...oficialia,
            materiaNombres: [],
            materiaId: Array.isArray(materiaId) ? materiaId : [],
            displayDireccion: direccion.trim() || "N/A"
          };
        }

        if (materiaNombres && !acc[id].materiaNombres.includes(materiaNombres)) {
          acc[id].materiaNombres.push(materiaNombres);
        }

        return acc;
      }, {});

      const result = Object.values(groupedRows).map(oficialia => ({
        ...oficialia,
        materiaNombresList: oficialia.materiaNombres.join(', ')
      }));

      setRows(result);
      setRowCount(total);
    } catch (error) {
      console.error("Error cargando la lista:", error);
      setErrorFetch("No fue posible cargar oficialías.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, sortModel, filterModel]);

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
      { field: "materiaNombresList", headerName: "Materias", flex: 1.5, minWidth: 250 },
      { field: "displayDireccion", headerName: "Dirección", flex: 1.5, minWidth: 250 },
      { field: "telefono", headerName: "Teléfono", flex: 0.8, minWidth: 140 },
      {
        field: "estado",
        headerName: "Estatus",
        flex: 0.7,
        minWidth: 110,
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
