import React, { useCallback, useMemo, useState } from 'react';
import { Box, Tooltip, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DeleteIcon from "@mui/icons-material/Delete";
import RestoreIcon from "@mui/icons-material/Restore";
import EditIcon from "@mui/icons-material/Edit";
import { findAll, deleteConcepto, updateStatusConcepto, GRID_CONFIG } from "@/shared/services/ConceptoService";
import ButtonAdd from '@/components/Button/ButtonAdd';
import TableMovimientos from '@/components/Table/TableMovimientos';
import ConfirmationDialog from '@/components/Alert/ConfirmationDialog/ConfirmationDialogGeneric';
import { useSnackbar } from '@/hooks/SnackbarProvider/SnackbarProvider';
import { buildSelectEnumOperator } from "@/components/Table/filtersCustom/operators/selectEnumOperator";
import useServerDataGrid from "@/hooks/useServerDataGrid";

export default function Concepto() {
    const { rows, rowCount, loading, errorFetch,
        paginationModel, onPaginationModelChange,
        sortModel, setSortModel,
        filterModel, setFilterModel,
        q, setQ,
        loadList, handleRefresh,
    } = useServerDataGrid(findAll, {
        filterMapping: GRID_CONFIG.filterMapping,
        initialSort: [{ field: "concepto", sort: "asc" }],
    });

    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMessage, setDialogMessage] = useState("");
    const [itemToToggle, setItemToToggle] = useState(null);
    const [actionType, setActionType] = useState("INACTIVE");
    const { showSnackbar } = useSnackbar();
    const navigate = useNavigate();

    const handleToggleStatus = (row) => {
        const isActivo = row.estado === "ACTIVE";
        setActionType(isActivo ? "INACTIVO" : "ACTIVO");
        setDialogMessage(isActivo 
           ? "El motivo de turnado seleccionado será inactivado del sistema."
           : "El motivo de turnado seleccionado será reactivado en el sistema."
        );
        setItemToToggle(row);
        setDialogOpen(true);
    };

    const handleConfirmToggle = async () => {
        if (!itemToToggle) {
            setDialogOpen(false);
            return;
        }

        try {
            const nuevoEstado = actionType === "ACTIVO" ? 0 : 1;
            await updateStatusConcepto(itemToToggle.id, nuevoEstado);
            showSnackbar(`Registro ${actionType === "ACTIVO" ? "activado" : "inactivado"} con éxito`, 'success', 'Éxito');
            loadList();
        } catch (error) {
            showSnackbar(error.response?.data?.[0]?.message || 'Error al actualizar el registro', 'error', 'Error');
        } finally {
            setDialogOpen(false);
            setItemToToggle(null);
        }
    };

    const handleCloseDialog = () => setDialogOpen(false);

    const handleEditConcepto = useCallback((concepto) => {
        navigate('/api/core/conceptos/editar_concepto', { state: { concepto } });
    }, [navigate]);

    const columns = useMemo(
        () => [
            { field: "concepto", headerName: "Motivo Turnado", flex: 1.5, minWidth: 200 },
            { field: "dias", headerName: "Días", flex: 1, minWidth: 100 },
            { field: "nombreTipoJuicio", headerName: "Juicio", flex: 1.5, minWidth: 200 },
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
                        <Stack direction="row" spacing={1}>
                            <Tooltip title="Editar">
                                <EditIcon
                                    className="icon-color"
                                    sx={{ cursor: "pointer" }}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        handleEditConcepto(params.row);
                                    }}
                                />
                            </Tooltip>
                            <Tooltip title={params.row.estado === "ACTIVE" ? "Inactivar" : "Activar"}>
                              {params.row.estado === "ACTIVE" ? (
                                <DeleteIcon
                                  className="icon-color"
                                  sx={{ cursor: "pointer" }}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleToggleStatus(params.row);
                                  }}
                                />
                              ) : (
                                <RestoreIcon
                                  className="icon-color"
                                  sx={{ cursor: "pointer" }}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleToggleStatus(params.row);
                                  }}
                                />
                              )}
                            </Tooltip>
                        </Stack>
                    </Box>
                ),
            },
        ],
        []
    );

    const actionsTopBar = useMemo(
        () => [
            {
                key: "nuevo-concepto",
                render: () => <ButtonAdd onClick={() => navigate("/api/core/conceptos/crear_conceptos")} />,
            },
        ],
        [navigate]
    );

    return (
        <>
            <TableMovimientos
                titleTable="Motivos de Turnado"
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
                onRowClick={(params) => handleEditConcepto(params.row)}
                typeCursor="pointer"
            />

            <ConfirmationDialog
                open={dialogOpen}
                onClose={handleCloseDialog}
                onConfirm={handleConfirmToggle}
                title={actionType === "ACTIVO" ? "¿Activar el registro?" : "¿Inactivar el registro?"}
                message={dialogMessage}
                btnLeft={"No, cancelar"}
                btnRight={actionType === "ACTIVO" ? "Sí, activar" : "Sí, inactivar"}
            />
        </>
    );
}
