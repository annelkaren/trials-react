import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { useState } from "react";

const Historico = ({ data }) => {
    const [open, setOpen] = useState(false);
    // Función para abrir el modal
    const handleOpen = () => {
        setOpen(true);
    };

    // Función para cerrar el modal
    const handleClose = () => {
        setOpen(false);
    };

    const StyledTableRow = styled(TableRow)(({ theme }) => ({
        '&:nth-of-type(odd)': {
            backgroundColor: theme.palette.action.hover,
        },
        '&:last-child td, &:last-child th': {
            border: 0,
        },
    }));
    return (
        <Box sx={{ width: '100%' }}>
            <Paper sx={{ width: '100%', mb: 2 }}>
                <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                    <Table stickyHeader sx={{ minWidth: 750 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell className='table-header'>Origen</TableCell>
                                <TableCell className='table-header'>Destino</TableCell>
                                <TableCell className='table-header'>Fecha de envio</TableCell>
                                <TableCell className='table-header'>Fecha de recepción</TableCell>
                                <TableCell className='table-header'>Concepto de envio</TableCell>
                                <TableCell className='table-header'>Concepto de recepción</TableCell>
                                <TableCell className='table-header'>Días termino</TableCell>
                                
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.map((historico) => (
                                <StyledTableRow key={historico.id} hover style={{ cursor: 'pointer' }}>
                                    <TableCell>{historico.origen}</TableCell>
                                    <TableCell>{historico.destino}</TableCell>
                                    <TableCell>{historico.fechaEnvio}</TableCell>
                                    <TableCell>{historico.fechaRecepcion}</TableCell>
                                    <TableCell>{historico.conceptoEnvio}</TableCell>
                                    <TableCell>{historico.conceptoRecepcion}</TableCell>
                                    <TableCell>{historico.diasTermino}</TableCell>
                                   
                                </StyledTableRow>
                            ))}
                            {data.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        No hay Actores.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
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
    );
}

export default Historico;