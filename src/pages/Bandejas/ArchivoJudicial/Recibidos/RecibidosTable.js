import {
    Box, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow
} from '@mui/material';
import PaginationGeneric from '../../../../components/Pagination/PaginationGeneric';
import text from '../../../../assets/Glosario';
import StyledTableRow from '../../../../shared/css/StylesTablesRows';

const RecibidosTable = ({
    recibidos,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
}) => {

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            timeZone: 'UTC'
        }).format(date);
    };

    return (
        <Box sx={{ width: '100%' }}>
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
                                <TableCell className='table-header'>{text.Juzgado}</TableCell>
                                <TableCell className='table-header'>{text.NoExpediente}</TableCell>
                                <TableCell className='table-header'>{text.actor}</TableCell>
                                <TableCell className='table-header'>{text.demandado}</TableCell>
                                <TableCell className='table-header'>{text.Tipo}</TableCell>
                                <TableCell className='table-header'>{text.FechaRecepcion}</TableCell>
                                <TableCell className='table-header'>{text.Paquete}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {recibidos.map((item) => {
                                return (
                                    <StyledTableRow
                                        key={item.id}
                                        hover
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <TableCell>{item.juzgado}</TableCell>
                                        <TableCell>{item.expediente} </TableCell>
                                        <TableCell>{item.actor} </TableCell>
                                        <TableCell>{item.demandado} </TableCell>
                                        <TableCell>{item.tipo} </TableCell>
                                        <TableCell>{formatDate(item.fechaRecepcion)} </TableCell>
                                        <TableCell>{item.paquete}</TableCell>
                                    </StyledTableRow>
                                )
                            })}
                            {recibidos.length === 0 && (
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

        </Box>
    );
};

export default RecibidosTable;
