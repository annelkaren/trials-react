import React, { useCallback, useMemo, useState } from 'react';
import { Box, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { findAll, deleteSalas, GRID_CONFIG } from 'shared/services/SalasService';
import ButtonAdd from '../../../components/Button/ButtonAdd';
import TableMovimientos from '../../../components/Table/TableMovimientos';
import ConfirmationDialog from '../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric';
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import { buildSelectEnumOperator } from 'components/Table/filtersCustom/operators/selectEnumOperator';
import { timeRangeOperator } from 'components/Table/filtersCustom/operators/timeRangeOperator';
import useServerDataGrid from 'hooks/useServerDataGrid';

const Salas = () => {
  const { rows, rowCount, loading, errorFetch,
          page, setPage, pageSize, setPageSize,
          sortModel, setSortModel,
          filterModel, setFilterModel,
          q, setQ,
          loadList, handleRefresh,
  } = useServerDataGrid(findAll, {
    filterMapping: GRID_CONFIG.filterMapping,
    initialSort: [{ field: "nombre", sort: "asc" }],
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [itemToDelete, setItemToDelete] = useState(null);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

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
      await deleteSalas(itemToDelete);
      showSnackbar("Registro eliminado con éxito", "success", "Éxito");
      loadList();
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

  const handleEdit = useCallback((sala) => {
    navigate('/api/core/salas/editar_salas', { state: { sala } });
  }, [navigate]);

  const columns = useMemo(
    () => [
      { field: "nombre", headerName: "Sala", flex: 1, minWidth: 150 },
      { field: "juez", headerName: "Juez", flex: 1.5, minWidth: 200 },
      { field: "juzgado", headerName: "Juzgado", flex: 1.5, minWidth: 200 },
      {
        field: "horario",
        headerName: "Horario",
        flex: 1,
        minWidth: 150,
        filterOperators: [timeRangeOperator],
        valueGetter: (params) => {
          if (params?.row?.bloque) {
            return `${params.row.bloque.horaInicial} - ${params.row.bloque.horaFinal}`;
          }
          return "";
        }
      },
      {
        field: "estado",
        headerName: "Estatus",
        flex: 1,
        minWidth: 120,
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
        key: "nueva-sala",
        render: () => <ButtonAdd onClick={() => navigate("/api/core/salas/crear_salas")} />,
      },
    ],
    [navigate]
  );

  return (
    <>
      <TableMovimientos
        titleTable="Salas"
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
        title={"¿Eliminar el registro?"}
        message={dialogMessage}
        btnLeft={"No, cancelar"}
        btnRight={"Sí, eliminar"}
      />
    </>
  );
};

export default Salas;
