import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { Link } from "react-router-dom";
import ButtonAdd from "../../../../components/Button/ButtonAdd";
import RefreshButton from "../../../../components/Button/RefreshButton";
import { useState } from "react";
import PaginationGeneric from "../../../../components/Pagination/PaginationGeneric";
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DoNotDisturbAltIcon from '@mui/icons-material/DoNotDisturbAlt';
const Audiencias = ({loadAudiencias,
    data,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage
}) => {
    // Función para cerrar el modal
    const [open, setOpen] = useState(false);


    const handleOpen = () => {
        setOpen(true);
    };

    // Función para cerrar el modal
    const handleClose = () => {
        setOpen(false);
    };
    const handleAcuerdo = () => {

    }

    const handleNotificacion = () => {

    }
    const StyledTableRow = styled(TableRow)(({ theme }) => ({
        '&:nth-of-type(odd)': {
            backgroundColor: theme.palette.action.hover,
        },
        '&:last-child td, &:last-child th': {
            border: 0,
        },
    }));
    return (<>
        <Box mb={2} mt={2} display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" alignItems="center">
                <Link to="">
                    <ButtonAdd />
                </Link>
                &nbsp;
                <RefreshButton onClick={loadAudiencias} />
            </Box>
        </Box>
        <Box sx={{ width: '100%' }}>
            <Paper sx={{ width: '100%', mb: 2 }}>
                <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                    <Table stickyHeader sx={{ minWidth: 750 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell className='table-header'>Tipo</TableCell>
                                <TableCell className='table-header'>Juez</TableCell>
                                <TableCell className='table-header'>Lugar</TableCell>
                                <TableCell className='table-header'>Fecha</TableCell>
                                <TableCell className='table-header'>Horario</TableCell>
                                <TableCell className='table-header'>Estatus</TableCell>
                                <TableCell className='table-header'>Acciones rápidas</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {(data ?? [])
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((acuerdo) => (
                                    <StyledTableRow key={acuerdo.id} hover style={{ cursor: 'pointer' }}>
                                        <TableCell>{acuerdo.tipo}</TableCell>
                                        <TableCell>{acuerdo.juez}</TableCell>
                                        <TableCell>{acuerdo.lugar}</TableCell>
                                        <TableCell>{acuerdo.fecha}</TableCell>
                                        <TableCell>{acuerdo.horario}</TableCell>
                                        <TableCell>{acuerdo.estatus}</TableCell>

                                        <TableCell>

                                            {(acuerdo.estatus == 'Programada') && (
                                                <IconButton onClick={handleOpen}>
                                                    <CalendarTodayIcon />
                                                </IconButton>
                                            )}
                                            {(acuerdo.estatus == 'Programada') && (
                                                <IconButton>
                                                    <DoNotDisturbAltIcon />
                                                </IconButton>
                                            )}




                                        </TableCell>


                                    </StyledTableRow>
                                ))}
                            {data.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        No hay Documentos.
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
            <Dialog open={open} onClose={handleClose}>
                <DialogTitle>Modal</DialogTitle>
                <DialogContent>
                    CONTENIDO POR CONFIRMAR
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} color="primary">Cerrar</Button>
                </DialogActions>
            </Dialog>
        </Box>
    </>)
}

export default Audiencias;