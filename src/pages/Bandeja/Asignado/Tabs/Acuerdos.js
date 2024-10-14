import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import RefreshButton from "../../../../components/Button/RefreshButton";
import ButtonAdd from "../../../../components/Button/ButtonAdd";
import { Link } from "react-router-dom";
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import TaskIcon from '@mui/icons-material/Task';
import { useEffect, useState } from "react";
import PaginationGeneric from "../../../../components/Pagination/PaginationGeneric";
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';

const Acuerdos = () => {

    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [acuerdos, setAcuerdos] = useState([]);

    const [open, setOpen] = useState(false);
    useEffect(() => {
        loadAcuerdos(); 
    }, []); 
    
    const loadAcuerdos = async () => {

        try {
            const acuerdosData = {
                content: [
                    { id: 1, numeroAcuerdo: "3532312", fechaAcuerdo: "26 feb 2021", resumen: "Admisión", estatus: "Creado" },
                    { id: 2, numeroAcuerdo: "3532312", fechaAcuerdo: "26 feb 2021", resumen: "Admisión", estatus: "Publicado" },
                    { id: 3, numeroAcuerdo: "3532312", fechaAcuerdo: "26 feb 2021", resumen: "Admisión", estatus: "Publicado" },
                ],
                page: {
                    number: 0,
                    size: 25,
                    totalElements: 4,
                    totalPages: 1
                }
            }
            setAcuerdos(acuerdosData.content);
            setPageable(acuerdosData.page);
        } catch (error) {

        } finally {

        }
    }

    // Función para abrir el modal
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

    return <>
        <Box mb={2} mt={2} display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" alignItems="center">

                <Grid item xs={2} mr={4}>
                    <Button variant="contained" className="button-save" onClick={handleAcuerdo}>
                        + Acuerdo
                    </Button>
                </Grid>

                <Grid item xs={2}>
                    <Button variant="contained" className="button-save" onClick={handleNotificacion}>
                        Ver notificaciones
                    </Button>
                </Grid>


            </Box>
        </Box>
        <Box mb={2} mt={2} display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" alignItems="center">
                <Link to="">
                    <ButtonAdd />
                </Link>
                &nbsp;
                <RefreshButton onClick={loadAcuerdos} />
            </Box>
        </Box>

        <Box sx={{ width: '100%' }}>
            <Paper sx={{ width: '100%', mb: 2 }}>
                <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                    <Table stickyHeader sx={{ minWidth: 750 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell className='table-header'>Número de acuerdo</TableCell>
                                <TableCell className='table-header'>Fecha de publicación</TableCell>
                                <TableCell className='table-header'>Resumen</TableCell>
                                <TableCell className='table-header'>Estatus</TableCell>
                                <TableCell className='table-header'>Acciones rapidas</TableCell>


                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {(acuerdos ?? [])
                                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                .map((acuerdo) => (
                                    <StyledTableRow key={acuerdo.id} hover style={{ cursor: 'pointer' }}>
                                        <TableCell>{acuerdo.numeroAcuerdo}</TableCell>
                                        <TableCell>{acuerdo.fechaAcuerdo}</TableCell>
                                        <TableCell>{acuerdo.resumen}</TableCell>
                                        <TableCell>{acuerdo.estatus}</TableCell>

                                        <TableCell>

                                            {(acuerdo.estatus != 'Creado') && (
                                                <IconButton onClick={handleOpen}>
                                                    <TaskIcon />
                                                </IconButton>
                                            )}

                                            {(acuerdo.estatus != 'Creado') && (
                                                <IconButton onClick={handleOpen}>
                                                    <NotificationsNoneIcon />
                                                </IconButton>
                                            )}

                                            <IconButton>
                                                <LibraryBooksIcon />
                                            </IconButton>



                                        </TableCell>


                                    </StyledTableRow>
                                ))}
                            {acuerdos.length === 0 && (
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
    </>
}

export default Acuerdos;