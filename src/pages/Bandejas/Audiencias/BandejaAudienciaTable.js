import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import text from "../../../assets/Glosario";
import DoDisturbAltIcon from "@mui/icons-material/DoDisturbAlt";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import ModalDiferirReprogramar from "../../../components/Acciones/ModalDiferirReprogramar";
import StyledTableRow from "shared/css/StylesTablesRows";
import PermContactCalendarIcon from "@mui/icons-material/PermContactCalendar";
import TableMovimientos from "../../../components/Table/TableMovimientos";

const BandejaAudienciaTable = ({
    rows,
    rowCount,
    loading,
    bandejas,
    pageable,
    onDelete,
    page,
    setPage,
    pageSize,
    setPageSize,
    rowsPerPage,
    setRowsPerPage,
    sortModel,
    setSortModel,
    filterModel,
    setFilterModel,
    q,
    setQ,
    handleRefresh,
    errorFetch,
    columns,
    actionsTopBar,
    isTab,
    isPieza = false,
    isConsulta,
    hasNotEtapaProcesal = false,
    itemAsignado,
    useModernGrid = false,
}) => {
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();

    const handleOpenModal = (id, item) => {
        setSelectedId(id);
        setSelectedItem(item);
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
        setSelectedId(null);
    };

    const handleRowClick = (item) => {
        if (!(isPieza || hasNotEtapaProcesal)) {
            navigate("/api/bandeja/audiencias/vista", {
                state: { item, isTab, isConsulta, from: location.pathname },
            });
        }
    };

    const modernColumns = useMemo(() => {
        const safeColumns = Array.isArray(columns) ? [...columns] : [];
        if (isPieza || hasNotEtapaProcesal) return safeColumns;
        if (safeColumns.some((column) => column?.field === "acciones")) return safeColumns;

        safeColumns.push({
            field: "acciones",
            headerName: "Acciones",
            sortable: false,
            filterable: false,
            minWidth: 170,
            flex: 1,
            renderCell: (params) => (
                <Box display="flex" justifyContent="center" alignItems="center" gap={1}>
                    {params.row.estatus === "PROGRAMADA" && (
                        <>
                            <Tooltip title="Diferir">
                                <CalendarTodayIcon
                                    className="icon-color"
                                    style={{ marginRight: "10px", cursor: "pointer" }}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        handleOpenModal(params.row.id, params.row);
                                    }}
                                />
                            </Tooltip>
                            <Tooltip title="Cancelar">
                                <DoDisturbAltIcon
                                    className="icon-color"
                                    style={{ marginRight: "10px", cursor: "pointer" }}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onDelete(params.row.id);
                                    }}
                                />
                            </Tooltip>
                        </>
                    )}

                    {params.row.estatus === "DIFERIDA" && (
                        <>
                            <Tooltip title="Reprogramar">
                                <CalendarTodayIcon
                                    className="icon-color"
                                    style={{ marginRight: "10px", cursor: "pointer" }}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        navigate("/api/bandeja/reprogramarAudiencias", {
                                            state: { item: params.row, isTab, itemAsignado, from: location.pathname },
                                        });
                                    }}
                                />
                            </Tooltip>
                            <Tooltip title="Cancelar">
                                <DoDisturbAltIcon
                                    className="icon-color"
                                    style={{ marginRight: "10px", cursor: "pointer" }}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onDelete(params.row.id);
                                    }}
                                />
                            </Tooltip>
                        </>
                    )}
                    {params.row.materia.toUpperCase() === "FAMILIAR" && (
                        <>
                            <Tooltip title="Asistencia">
                                <PermContactCalendarIcon
                                    className="icon-color"
                                    style={{ marginRight: "10px", cursor: "pointer" }}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        navigate("/api/bandeja/audiencias/asistencia", {
                                            state: { item: params.row, isTab, itemAsignado, from: location.pathname },
                                        });
                                    }}
                                />
                            </Tooltip>
                        </>
                    )}
                </Box>
            ),
        });

        return safeColumns;
    }, [columns, hasNotEtapaProcesal, isPieza, isTab, itemAsignado, location.pathname, navigate, onDelete]);

    if (useModernGrid) {
        return (
            <>
                <TableMovimientos
                    titleTable="Audiencias"
                    onRefresh={handleRefresh}
                    q={q}
                    setQ={setQ}
                    rows={rows}
                    rowCount={rowCount}
                    loading={loading}
                    getRowId={(row) => row.id}
                    page={page}
                    setPage={setPage}
                    pageSize={pageSize}
                    setPageSize={setPageSize}
                    sortModel={sortModel}
                    setSortModel={setSortModel}
                    filterModel={filterModel}
                    setFilterModel={setFilterModel}
                    errorFetch={errorFetch}
                    columns={modernColumns}
                    actionsTopBar={actionsTopBar}
                    typeCursor={isPieza || hasNotEtapaProcesal ? "default" : "pointer"}
                    onRowClick={(params) => handleRowClick(params.row)}
                />

                <ModalDiferirReprogramar
                    open={modalOpen}
                    onClose={handleCloseModal}
                    id={selectedId}
                    item={selectedItem}
                    handleRefresh={handleRefresh}
                    isTab={isTab}
                    itemAsignado={itemAsignado}
                />
            </>
        );
    }

    return (
        <Box sx={{ width: "100%" }}>
            <Paper sx={{ width: "100%", mb: 2 }}>
                <PaginationGeneric
                    pageable={pageable}
                    page={page}
                    setPage={setPage}
                    rowsPerPage={rowsPerPage}
                    setRowsPerPage={setRowsPerPage}
                />
                <TableContainer sx={{ maxHeight: 600, overflowY: "auto" }}>
                    <Table stickyHeader sx={{ minWidth: 750 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell className="table-header">{text.Tipo}</TableCell>
                                <TableCell className="table-header">{text.Juez}</TableCell>
                                {!isTab && (
                                    <TableCell className="table-header">{text.numCarpeta}</TableCell>
                                )}
                                <TableCell className="table-header">{text.lugar}</TableCell>
                                {isTab ? (
                                    <>
                                        <TableCell className="table-header">{text.fecha}</TableCell>
                                        <TableCell className="table-header">{text.Horario}</TableCell>
                                    </>
                                ) : (
                                    <TableCell className="table-header">{text.FechaHora}</TableCell>
                                )}
                                <TableCell className="table-header">{text.Estatus}</TableCell>
                                {!(isPieza || hasNotEtapaProcesal) && <TableCell className="table-header">{text.Acciones}</TableCell>}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {bandejas.map((item) => {
                                const fechaHora = item.fechaHora ? new Date(item.fechaHora) : null;
                                const fecha = fechaHora ? fechaHora.toLocaleDateString() : null;
                                const hora = fechaHora
                                    ? fechaHora.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
                                    : null;

                                return (
                                    <StyledTableRow
                                        key={item.id}
                                        hover
                                        style={{ cursor: "pointer" }}
                                        onClick={() => handleRowClick(item)}
                                    >
                                        <TableCell>{item.tipoAudiencia.charAt(0).toUpperCase() + item.tipoAudiencia.slice(1).toLowerCase()}</TableCell>
                                        <TableCell>{item.juez}</TableCell>
                                        {!isTab && (<TableCell>{item.numCarpeta}</TableCell>)}
                                        <TableCell>{item.lugar}</TableCell>
                                        {isTab ? (
                                            <>
                                                <TableCell>{fecha}</TableCell>
                                                <TableCell>{hora}</TableCell>
                                            </>
                                        ) : (
                                            <TableCell>{fechaHora ? fechaHora.toLocaleString() : null}</TableCell>
                                        )}
                                        <TableCell>{item.estatus.charAt(0).toUpperCase() + item.estatus.slice(1).toLowerCase()}</TableCell>
                                        {!(isPieza || hasNotEtapaProcesal) && (
                                            <TableCell>
                                                <Box display="flex" justifyContent="center" alignItems="center" gap={1}>
                                                    {item.estatus === "PROGRAMADA" && (
                                                        <>
                                                            <Tooltip title="Diferir">
                                                                <CalendarTodayIcon
                                                                    className="icon-color"
                                                                    style={{ marginRight: "10px" }}
                                                                    onClick={(event) => {
                                                                        event.stopPropagation();
                                                                        handleOpenModal(item.id, item);
                                                                    }}
                                                                    disabled={isConsulta}
                                                                />
                                                            </Tooltip>
                                                            <Tooltip title="Cancelar">
                                                                <DoDisturbAltIcon
                                                                    className="icon-color"
                                                                    style={{ marginRight: "10px" }}
                                                                    onClick={(event) => {
                                                                        event.stopPropagation();
                                                                        onDelete(item.id);
                                                                    }}
                                                                    disabled={isConsulta}
                                                                />
                                                            </Tooltip>
                                                        </>
                                                    )}
                                                    {item.estatus === "DIFERIDA" && (
                                                        <>
                                                            <Tooltip title="Reprogramar">
                                                                <CalendarTodayIcon
                                                                    className="icon-color"
                                                                    style={{ marginRight: "10px" }}
                                                                    onClick={(event) => {
                                                                        event.stopPropagation();
                                                                        navigate("/api/bandeja/reprogramarAudiencias", {
                                                                            state: { item, isTab, itemAsignado, from: location.pathname },
                                                                        });
                                                                    }}
                                                                    disabled={isConsulta}
                                                                />
                                                            </Tooltip>
                                                            <Tooltip title="Cancelar">
                                                                <DoDisturbAltIcon
                                                                    className="icon-color"
                                                                    style={{ marginRight: "10px" }}
                                                                    onClick={(event) => {
                                                                        event.stopPropagation();
                                                                        onDelete(item.id);
                                                                    }}
                                                                    disabled={isConsulta}
                                                                />
                                                            </Tooltip>
                                                        </>
                                                    )}

                                                    <Tooltip title="Asistencia">
                                                        <PermContactCalendarIcon
                                                            className="icon-color"
                                                            style={{ marginRight: "10px" }}
                                                            onClick={(event) => {
                                                                event.stopPropagation();
                                                                navigate("/api/bandeja/audiencias/asistencia", {
                                                                    state: { item, isTab, itemAsignado, from: location.pathname },
                                                                });
                                                            }}
                                                            disabled={isConsulta}
                                                        />
                                                    </Tooltip>
                                                </Box>
                                            </TableCell>
                                        )}
                                    </StyledTableRow>
                                );
                            })}
                            {bandejas.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        No hay registros disponibles.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <PaginationGeneric
                    pageable={pageable}
                    page={page}
                    setPage={setPage}
                    rowsPerPage={rowsPerPage}
                    setRowsPerPage={setRowsPerPage}
                />
            </Paper>

            <ModalDiferirReprogramar
                open={modalOpen}
                onClose={handleCloseModal}
                id={selectedId}
                item={selectedItem}
                handleRefresh={handleRefresh}
                isTab={isTab}
                itemAsignado={itemAsignado}
            />
        </Box>
    );
};

export default BandejaAudienciaTable;
