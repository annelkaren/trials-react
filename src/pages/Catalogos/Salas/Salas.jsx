import React, { useCallback, useMemo, useState } from 'react';
import { Box, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EditIcon from "@mui/icons-material/Edit";
import { findAll, updateStatus, GRID_CONFIG } from "@/shared/services/SalasService";
import ButtonAdd from '@/components/Button/ButtonAdd';
import TableMovimientos from '@/components/Table/TableMovimientos';
import ConfirmationDialog from '@/components/Alert/ConfirmationDialog/ConfirmationDialogGeneric';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import { buildSelectEnumOperator } from "@/components/Table/filtersCustom/operators/selectEnumOperator";
import { timeRangeOperator } from "@/components/Table/filtersCustom/operators/timeRangeOperator";
import useServerDataGrid from "@/hooks/useServerDataGrid";

const Salas = () => {
  const {
    rows,
    rowCount,
    loading,
    errorFetch,
    paginationModel,
    onPaginationModelChange,
    sortModel,
    setSortModel,
    filterModel,
    setFilterModel,
    q,
    setQ,
    loadList,
    handleRefresh,
  } = useServerDataGrid(findAll, {
    filterMapping: GRID_CONFIG.filterMapping,
    initialSort: [{ field: "nombre", sort: "asc" }],
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [itemToToggle, setItemToToggle] = useState(null);
  const [actionType, setActionType] = useState("INACTIVE");
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const handleToggleStatus = useCallback((row) => {
    const isActive = row.estado === "ACTIVE";
    const juez = (row.juez ?? "").trim();
    const noTieneJuez = !juez || juez.toLowerCase() === "por asignar";

    if (!isActive && noTieneJuez) {
      showSnackbar("No es posible activar esta sala ya que no cuenta con juez.", "error", "Error");
      return;
    }

    setActionType(isActive ? "INACTIVO" : "ACTIVO");
    setDialogMessage(
      isActive
        ? "El registro seleccionado sera inactivado del sistema."
        : "El registro seleccionado sera reactivado en el sistema."
    );
    setItemToToggle(row);
    setDialogOpen(true);
  }, [showSnackbar]);

  const handleConfirmToggle = async () => {
    if (!itemToToggle) {
      setDialogOpen(false);
      return;
    }

    try {
      const newStatusOrdinal = actionType === "ACTIVO" ? 0 : 1;
      await updateStatus(itemToToggle.id, newStatusOrdinal);
      showSnackbar(
        `Registro ${actionType === "ACTIVO" ? "activado" : "inactivado"} con exito`,
        "success",
        "Exito"
      );
      loadList();
    } catch (error) {
      console.error("Error actualizando registro:", error);
      const errorMessage = error.response?.data?.[0]?.message || "El registro no fue actualizado";
      showSnackbar(errorMessage, "error", "Error");
    } finally {
      setDialogOpen(false);
      setItemToToggle(null);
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
        valueGetter: (value, row) => {
          if (row?.bloque) {
            return `${row.bloque.horaInicial} - ${row.bloque.horaFinal}`;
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
        valueGetter: (value, row) => (row?.estado === "ACTIVE" ? "Activo" : "Inactivo"),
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
            <Tooltip title={params.row.estado === "ACTIVE" ? "Inactivar" : "Activar"}>
              {params.row.estado === "ACTIVE" ? (
                <BlockIcon
                  className="icon-color"
                  sx={{ cursor: "pointer" }}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleToggleStatus(params.row);
                  }}
                />
              ) : (
                <CheckCircleIcon
                  className="icon-color"
                  sx={{ cursor: "pointer" }}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleToggleStatus(params.row);
                  }}
                />
              )}
            </Tooltip>
          </Box>
        ),
      },
    ],
    [handleEdit, handleToggleStatus]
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
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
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
        onConfirm={handleConfirmToggle}
        title={actionType === "ACTIVO" ? "Activar el registro?" : "Inactivar el registro?"}
        message={dialogMessage}
        btnLeft={"No, cancelar"}
        btnRight={actionType === "ACTIVO" ? "Si, activar" : "Si, inactivar"}
      />
    </>
  );
};

export default Salas;
