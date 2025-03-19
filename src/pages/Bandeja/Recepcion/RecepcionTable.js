import React, { useState } from 'react';
import { Box, Checkbox, Grid, IconButton, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import AddTaskIcon from '@mui/icons-material/AddTask';
import UndoIcon from '@mui/icons-material/Undo';
import text from '../../../assets/Glosario';
import ReturnTurnadoModal from "../../../components/Modal/ReturnTurnadoModal";
import { useNavigate } from "react-router-dom";
import RecepcionModal from '../../../components/ModalPersonalJuzgado/RecepcionModal';
import Breadcrumbs from '../../../components/Breadcrumb/breadcrumbs';
import { useToastAlert } from '../../../components/Alert/ToastAlertSave/ToastAlertSave';
import RefreshButton from '../../../components/Button/RefreshButton';
import RecepcionMultipleModal from '../../../components/Modal/RecepcionMultipleModal';

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
        backgroundColor: theme.palette.action.hover,
    },
    '&:last-child td, &:last-child th': {
        border: 0,
    },
}));

const RecepcionTable = ({
    bandejas,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    handleRefresh
}) => {
    const navigate = useNavigate();
    const { showSnackbar } = useToastAlert();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedExpediente, setSelectedExpediente] = useState(null);
    const [isRecepcionModalOpen, setIsRecepcionModalOpen] = useState(false);
    const [recepcionItem, setRecepcionItem] = useState(null);
    const [isInterno, setIsInterno] = useState(null);
    const [isRecepcionMultiOpen, setIsRecepcionMultiOpen] = useState(false);
    const [selected, setSelected] = useState([]);
    const [cartItems, setCartItems] = useState([]);
    const StyledButton = styled(IconButton)(({ theme }) => ({
        backgroundColor: '#8c92bc', // Color de fondo del botón
        color: 'white', // Color del ícono
        borderRadius: '50%', // Hace que sea circular
        '&:hover': {
            backgroundColor: '#afb3d0', // Color al pasar el mouse
        },
    }));

    const handleOpenModal = (expediente, documentoId, isInterno = true) => {

        setSelectedExpediente({ expediente, documentoId, isInterno });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedExpediente(null);
    };

    const handleSave = (data) => {
        handleCloseModal();
    };

    const handleRecepcionAnexos = (item) => {
        navigate('/api/bandeja/recepcion/anexos', { state: { item } });
    };

    const handleRecepcion = (item) => {
        setRecepcionItem(item);
        setIsRecepcionModalOpen(true);
    };

    const handleCloseRecepcionModal = () => {
        setIsRecepcionModalOpen(false);
    };

    const handleSelectAll = (event) => {
        if (event.target.checked) {
            const newSelecteds = bandejas
                .map((item) => `${item.carpetaId}-${item.tipoEntrada}`)
                .filter((itemId) => itemId !== null);
            setSelected(newSelecteds);
        } else {
            setSelected([]);
        }
    };

    const isSelected = (carpetaId, tipoEntrada) => {
        const uniqueId = `${carpetaId}-${tipoEntrada}`;
        return selected.indexOf(uniqueId) !== -1;
    };

    const handleSelectRow = (carpetaId, id, tipoEntrada) => {
        const uniqueId = `${carpetaId}-${tipoEntrada}`;
        setSelected((prevSelected) =>
            prevSelected.includes(uniqueId)
                ? prevSelected.filter((selectedId) => selectedId !== uniqueId)
                : [...prevSelected, uniqueId]
        );
    };

    const addToRecepcion = () => {

        const selectedItems = bandejas.filter((item) =>
            selected.includes(`${item.carpetaId}-${item.tipoEntrada}`)
        );  

        
        const newItemsToAdd = selectedItems.filter(
            (item) => !cartItems.some((cartItem) => cartItem.id === item.id)
        );
        
        setCartItems([...cartItems, ...newItemsToAdd]);
        setSelected([]);
        if (newItemsToAdd.length > 0) {
            setIsRecepcionMultiOpen(true);
        } else {
            showSnackbar('Seleccione al menos un registro', 'error');
        }
    };

    //funciones para recepción multiple:
    const handleCloseModalRecepcionMulti = () => {
        
        setIsRecepcionMultiOpen(false);
    }

    const handleSaveRecepcionMulti = () => {

    }




    return (
        <Box sx={{ width: '100%' }}>
            <Grid className="box-sombra">
                <Box mb={2} display="flex" alignItems="center">
                    <Breadcrumbs istitulo="true" className="title2" />
                    <Box display="flex" alignItems="center" sx={{ marginLeft: 2 }}>
                        <RefreshButton onClick={handleRefresh} />
                    </Box>

                    <Box display="flex" alignItems="center" sx={{ ml: 1 }}>
                        <Tooltip title="Turnar">
                            <StyledButton onClick={addToRecepcion}>
                                <AddTaskIcon />
                            </StyledButton>
                        </Tooltip>
                    </Box>
                </Box>

                <Paper sx={{ width: '100%', mb: 2 }}>
                    <PaginationGeneric
                        pageable={pageable}
                        page={page}
                        setPage={setPage}
                        rowsPerPage={rowsPerPage}
                        setRowsPerPage={setRowsPerPage}
                    />
                    <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                        <Table stickyHeader sx={{ minWidth: 750 }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell className="table-header" padding="checkbox">
                                        <Checkbox
                                            indeterminate={
                                                selected.length > 0 &&
                                                selected.length < bandejas.length
                                            }
                                            checked={
                                                bandejas.length > 0 &&
                                                selected.length === bandejas.length
                                            }
                                            onChange={handleSelectAll}
                                        />
                                    </TableCell>
                                    <TableCell className='table-header'>{text.Folio}</TableCell>
                                    <TableCell className='table-header'>{text.NoExpediente}</TableCell>
                                    <TableCell className='table-header'>{text.TipoEntrada}</TableCell>
                                    <TableCell className='table-header'>{text.Origen}</TableCell>
                                    <TableCell className='table-header'>{text.Concepto}</TableCell>
                                    <TableCell className='table-header'>{text.FechaHoraEnvio}</TableCell>
                                    <TableCell className='table-header'>{text.Acciones}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {bandejas.map((item) => {
                                    isSelected(item.carpetaId);
                                    return (
                                        <StyledTableRow
                                            key={item.id}
                                            hover
                                            style={{ cursor: "pointer" }}
                                            selected={isSelected(item.carpetaId, item.tipoEntrada)}>
                                            <TableCell padding="checkbox">
                                                <Checkbox
                                                    checked={isSelected(item.carpetaId, item.tipoEntrada)}
                                                    disabled={item.estatus === "Turnado"}
                                                    onClick={(e) => e.stopPropagation()}
                                                    onChange={() => handleSelectRow(item.carpetaId, item.id, item.tipoEntrada)}
                                                />
                                            </TableCell>
                                            <TableCell>{item.folio}</TableCell>
                                            <TableCell>{item.expediente}</TableCell>
                                            <TableCell>{item.tipoEntrada === "Promocion" ? 'Promoción' : item.tipoEntrada}</TableCell>
                                            <TableCell>{item.origen}</TableCell>
                                            <TableCell>{item.concepto}</TableCell>
                                            <TableCell>{new Date(item.fechaHoraEnvio).toLocaleString()}</TableCell>
                                            <TableCell>
                                                {item.isInterno ? (
                                                    <Tooltip title="Devolver">
                                                        <UndoIcon
                                                            style={{ marginRight: '10px' }}
                                                            className='icon-color'
                                                            onClick={() => handleOpenModal(item.expediente, item.id)}
                                                        />
                                                    </Tooltip>
                                                ) : <Tooltip title="Devolver a oficialia">
                                                    <UndoIcon
                                                        style={{ marginRight: '10px' }}
                                                        className='icon-color'
                                                        onClick={() => handleOpenModal(item.expediente, item.id, false)}
                                                    />
                                                </Tooltip>
                                                }
                                                <Tooltip title="Recepción">
                                                    <AddTaskIcon
                                                        style={{ marginRight: '10px' }}
                                                        className='icon-color'
                                                        onClick={() => item.isInterno ? handleRecepcion(item) : handleRecepcionAnexos(item)}
                                                    />
                                                </Tooltip>

                                            </TableCell>
                                        </StyledTableRow>
                                    )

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

                <ReturnTurnadoModal
                    isOpen={isModalOpen}
                    handleClose={handleCloseModal}
                    expediente={selectedExpediente}
                    handleSave={handleSave}
                    handleRefresh={handleRefresh}
                />

                <RecepcionModal
                    open={isRecepcionModalOpen}
                    onClose={handleCloseRecepcionModal}
                    item={recepcionItem}
                    handleRefresh={handleRefresh}
                />

                <RecepcionMultipleModal
                    isInterno={isInterno}
                    isOpen={isRecepcionMultiOpen}
                    handleClose={handleCloseModalRecepcionMulti}
                    carItems={cartItems}
                    handleSave={handleSaveRecepcionMulti}
                />
            </Grid>
        </Box>
    )
};

export default RecepcionTable;
