import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Tooltip, Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DeleteIcon from "@mui/icons-material/Delete";
import CheckIcon from '@mui/icons-material/Check';
import { getConceptos, deleteConcepto, updateStatusConcepto } from 'shared/services/ConceptoService';
import ButtonAdd from '../../../components/Button/ButtonAdd';
import TableMovimientos from '../../../components/Table/TableMovimientos';
import ConfirmationDialog from '../../../components/Alert/ConfirmationDialog/ConfirmationDialogGeneric';
import { useSnackbar } from '../../../hooks/SnackbarProvider/SnackbarProvider';
import { buildServerFiltersFromGrid } from "shared/utils/gridServerFilterUtils";
import useDebounce from '../../../hooks/useDebounce';
import { buildSelectEnumOperator } from 'components/Table/filtersCustom/operators/selectEnumOperator';

export default function Concepto() {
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
        concepto: "nombre",
        dias: "dias",
        nombreTipoJuicio: "tipoJuicio.nombre",
        estado: "estatus"
    }), []);

    const loadConceptos = useCallback(async () => {
        setLoading(true);
        setErrorFetch("");

        try {
            const serverFiltersFromGrid = buildServerFiltersFromGrid(filterModel, gridFilterMapping);
            const { rows: fetchedRows, total } = await getConceptos({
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
            console.error('Error cargando los motivos de turnado:', error);
            setErrorFetch("No fue posible cargar los conceptos.");
        } finally {
            setLoading(false);
        }
    }, [page, pageSize, sortModel, filterModel, debouncedQ, gridFilterMapping]);

    useEffect(() => {
        loadConceptos();
    }, [loadConceptos]);

    const handleRefresh = () => {
        setPage(0);
        loadConceptos();
    };

    const handleDelete = (id) => {
        setDialogMessage("El motivo de turnado seleccionado será permanentemente eliminado.");
        setItemToDelete(id);
        setDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) {
            setDialogOpen(false);
            return;
        }

        try {
            await deleteConcepto(itemToDelete);
            showSnackbar('Registro eliminado con éxito', 'success', 'Éxito');
            await loadConceptos();
        } catch (error) {
            showSnackbar(error.response?.data?.[0]?.message || 'Error al eliminar el registro', 'error', 'Error');
        } finally {
            setDialogOpen(false);
            setItemToDelete(null);
        }
    };

    const handleCloseDialog = () => setDialogOpen(false);

    const handleUpdateStatus = async (item) => {
        const nuevoEstado = item.estado === 'ACTIVE' ? 1 : 0;
        const mensajeAccion = nuevoEstado === 1 ? 'desactivado' : 'activado';

        try {
            await updateStatusConcepto(item.id, nuevoEstado);
            showSnackbar(`Registro ${mensajeAccion} con éxito`, 'success', 'Éxito');
            await loadConceptos();
        } catch (error) {
            showSnackbar(`Error al ${mensajeAccion} el registro`, 'error', 'Error');
        }
    };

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
                        <Stack direction="row" spacing={1}>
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
                            <Tooltip title={params.row.estado === 'ACTIVE' ? 'Desactivar' : 'Activar'}>
                                <CheckIcon
                                    className="icon-color"
                                    sx={{ cursor: "pointer" }}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        handleUpdateStatus(params.row);
                                    }}
                                />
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
                onRowClick={(params) => handleEditConcepto(params.row)}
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
}
