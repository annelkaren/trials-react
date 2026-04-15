import React, { useCallback, useMemo, useState } from "react";
import { Box, Tooltip } from "@mui/material";
import { useNavigate } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { findAll, remove, GRID_CONFIG } from "shared/services/BloqueService";
import ButtonAdd from "../../../components/Button/ButtonAdd";
import TableMovimientos from "../../../components/Table/TableMovimientos";
import ConfirmationDialog from "../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric";
import { useSnackbar } from "../../../hooks/SnackbarProvider/SnackbarProvider";
import { buildSelectEnumOperator } from "components/Table/filtersCustom/operators/selectEnumOperator";
import { timeOperator } from "components/Table/filtersCustom/operators/timeOperator";
import useServerDataGrid from "hooks/useServerDataGrid";

const Bloque = () => {
  const { rows, rowCount, loading, errorFetch,
          page, setPage, pageSize, setPageSize,
          sortModel, setSortModel,
          filterModel, setFilterModel,
          q, setQ,
          loadList, handleRefresh,
  } = useServerDataGrid(findAll, {
    filterMapping: GRID_CONFIG.filterMapping,
    initialSort: [],
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [itemToDelete, setItemToDelete] = useState(null);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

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

  const handleEdit = useCallback((item) => {
    navigate(`/api/core/bloques/${item.id}/editar-bloque`, { state: { item } });
  }, [navigate]);

  const columns = useMemo(
    () => [
      { field: "horaInicial", headerName: "Hora Inicial", flex: 1, minWidth: 150, filterOperators: [timeOperator] },
      { field: "horaFinal", headerName: "Hora Final", flex: 1, minWidth: 150, filterOperators: [timeOperator] },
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
        key: "nuevo-bloque",
        render: () => <ButtonAdd onClick={() => navigate("/api/core/bloques/add")} />,
      },
    ],
    [navigate]
  );

  return (
    <>
      <TableMovimientos
        titleTable="Bloques"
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

export default Bloque;

