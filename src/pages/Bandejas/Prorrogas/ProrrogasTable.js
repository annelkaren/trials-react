import { Box, Checkbox, Grid, IconButton, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import StyledTableRow from "../../../shared/css/StylesTablesRows";
import { useContext, useEffect, useState } from "react";
import text from "../../../assets/Glosario";
import EditIcon from '@mui/icons-material/Edit';

import keycloakConf from "../../../api/keycloakConf";
import ProrrogaModal from "./ProrrogaModal";
import DownloadDoneIcon from '@mui/icons-material/DownloadDone';
const ProrrogasTable = ({
    data,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    loading,
    handleRefresh,
    setSearchQuery,


}) => {

    const [openModalProrroga, setOpenModalProrroga] = useState(false);
    const [itemSelected, setItemSelected] = useState("");
    const [selected, setSelected] = useState([]);
    const LOCAL_STORAGE_KEY = "bandejaProrrogas";
    const StyledButton = styled(IconButton)(({ theme }) => ({
        backgroundColor: '#8c92bc', // Color de fondo del botón
        color: 'white', // Color del ícono
        borderRadius: '50%', // Hace que sea circular
        '&:hover': {
            backgroundColor: '#afb3d0', // Color al pasar el mouse
        },
    }));
    const getBandejaFromStorage = () => {
        try {
            const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch (err) {
            console.error("Error leyendo localStorage:", err);
            return [];
        }
    };

    const saveBandejaToStorage = (data) => {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
        } catch (err) {
            console.error("Error guardando en localStorage:", err);
        }
    };

    const modalAutorizacion = (row) => {
        setOpenModalProrroga(true);
        setItemSelected(row);
    }

    const isSelected = (id, tipoEntrada) => {
        const uniqueId = `${id}-${tipoEntrada}`;
        return selected.indexOf(uniqueId) !== -1;
    };


    const handleSelectAll = (event) => {
        const currentStorage = getBandejaFromStorage();

        if (event.target.checked) {
            const newSelecteds = data
                .map((item) => `${item.id}-${item.tipoEntrada}`)
                .filter((itemId) => itemId !== null);

            // Filtrar solo los nuevos elementos no existentes en localStorage
            const itemsToAdd = data.filter((item) => {
                const uniqueId = `${item.id}-${item.tipoEntrada}`;
                return !currentStorage.some((storedItem) =>
                    `${storedItem.id}-${storedItem.tipoEntrada}` === uniqueId
                );
            });

            const updatedStorage = [...currentStorage, ...itemsToAdd];
            saveBandejaToStorage(updatedStorage);
            setSelected(newSelecteds);
        } else {
            // Deseleccionar todo
            const idsToRemove = data.map((item) => `${item.id}-${item.tipoEntrada}`);
            const updatedStorage = currentStorage.filter((item) =>
                !idsToRemove.includes(`${item.id}-${item.tipoEntrada}`)
            );
            saveBandejaToStorage(updatedStorage);
            setSelected([]);
        }
    };

    useEffect(() => {
        const stored = getBandejaFromStorage();
        if (stored.length > 0) {
            const storedIds = stored.map((item) => `${item.id}-${item.tipoEntrada}`);
            setSelected(storedIds);
        }

    }, []);

    const handleSelectRow = (id, tipoEntrada) => {
        const uniqueId = `${id}-${tipoEntrada}`;
        const currentStorage = getBandejaFromStorage();

        setSelected((prevSelected) => {
            const isAlreadySelected = prevSelected.includes(uniqueId);

            let updatedSelected;
            let updatedStorage;

            if (isAlreadySelected) {
                // Deseleccionar
                updatedSelected = prevSelected.filter((item) => item !== uniqueId);
                updatedStorage = currentStorage.filter((item) => `${item.id}-${item.tipoEntrada}` !== uniqueId);
            } else {
                // Seleccionar
                updatedSelected = [...prevSelected, uniqueId];

                const itemToAdd = data.find((item) => `${item.id}-${item.tipoEntrada}` === uniqueId);
                if (itemToAdd) {
                    updatedStorage = [...currentStorage, itemToAdd];
                } else {
                    updatedStorage = currentStorage;
                }
            }

            saveBandejaToStorage(updatedStorage);
            return updatedSelected;
        });
    };

    return (
        <>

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
                                    <TableCell className="table-header" padding="checkbox">
                                        <Checkbox
                                            indeterminate={
                                                selected.length > 0 &&
                                                selected.length < data.length
                                            }
                                            checked={
                                                data.length > 0 &&
                                                selected.length === data.length
                                            }
                                            onChange={handleSelectAll}
                                        />
                                    </TableCell>
                                    <TableCell className="table-header" align="center">
                                        {text.NoExpediente}
                                    </TableCell>
                                    <TableCell className="table-header" align="center">
                                        {text.TipoEntrada}
                                    </TableCell>
                                    <TableCell className="table-header" align="center">
                                        {text.motivoTurnado}
                                    </TableCell>
                                    <TableCell className="table-header" align="center">
                                        Cumplimiento de termino
                                    </TableCell>
                                    <TableCell className="table-header" align="center">
                                        Alta solicitud de prorroga'
                                    </TableCell>
                                    <TableCell className="table-header" align="center">
                                        Nuevo término propuesto
                                    </TableCell>
                                    <TableCell className="table-header" align="center">
                                        Solicitante
                                    </TableCell>
                                    <TableCell className="table-header" align="center">
                                        {text.Acciones}
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.map((item) => {
                                    const isItemSelected = isSelected(item.id);
                                    return (
                                        <StyledTableRow
                                            key={item.id}
                                            hover
                                            style={{ cursor: "pointer" }}
                                            selected={isSelected(item.id, item.tipoEntrada)}

                                        >
                                            <TableCell padding="checkbox">
                                                <Checkbox
                                                    checked={isSelected(item.id, item.tipoEntrada)}
                                                    disabled={item.estatus === "Turnado"}
                                                    onClick={(e) => e.stopPropagation()}
                                                    onChange={() => handleSelectRow(item.id, item.tipoEntrada)}
                                                />
                                            </TableCell>
                                            <TableCell align="center" >
                                                {item.expediente}
                                            </TableCell>
                                            <TableCell align="center" >
                                                {item.tipoEntrada === "Promocion" ? 'Promoción' : item.tipoEntrada}
                                            </TableCell>
                                            <TableCell align="center" >{item.motivo}</TableCell>

                                            <TableCell align="center" >
                                                {new Date(item.fechaTermino).toLocaleString()}
                                            </TableCell>
                                            <TableCell align="center" >
                                                {(new Date(item.fechaAltaSolicitud).toLocaleString())}

                                            </TableCell>
                                            <TableCell align="center" >
                                                {(new Date(item.fechaProrroga).toLocaleString())}

                                            </TableCell>
                                            <TableCell align="center" >
                                                {item.nombreCompleto}
                                            </TableCell>
                                            <TableCell align="center">
                                                <StyledButton onClick={() => modalAutorizacion(item)}>
                                                    <DownloadDoneIcon />
                                                </StyledButton>
                                               
                                            </TableCell>
                                        </StyledTableRow>
                                    );
                                })}
                                {data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={8} align="center">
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
            </Box>

            <ProrrogaModal
                openModal={openModalProrroga}
                onClose={() => {
                    setOpenModalProrroga(false);
                    handleRefresh();
                }}

                data={itemSelected}
            />

        </>
    );
}

export default ProrrogasTable;
