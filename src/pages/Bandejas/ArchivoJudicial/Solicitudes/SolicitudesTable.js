import {
    Box, Paper, Stack, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow,
    Tooltip
} from '@mui/material';
import PaginationGeneric from '../../../../components/Pagination/PaginationGeneric';
import text from '../../../../assets/Glosario';
import StyledTableRow from '../../../../shared/css/StylesTablesRows';
import DoNotDisturbAltSharpIcon from '@mui/icons-material/DoNotDisturbAltSharp';
import SendSharpIcon from '@mui/icons-material/SendSharp';

const SolicitudesTable = ({
    solicitudes,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    onCancel,
    onDevolver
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
                                <TableCell className='table-header'>{text.Urgente}</TableCell>
                                <TableCell className='table-header'>{text.FechaSolicitud}</TableCell>
                                <TableCell className='table-header'>{text.FechaTermino}</TableCell>
                                <TableCell className='table-header'>{text.Acciones}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {solicitudes.map((item) => {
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
                                        <TableCell>{item.urgente}</TableCell>
                                        <TableCell>{formatDate(item.fechaSolicitud)} </TableCell>
                                        <TableCell>{item.fechaTermino} </TableCell>
                                        <TableCell align="center">
                                            <Stack direction="row">
                                                <Tooltip title="Enviar">
                                                    <SendSharpIcon
                                                        style={{ marginRight: '10px' }}
                                                        className='icon-color' onClick={(event) => {
                                                            event.stopPropagation();
                                                            onDevolver?.(item.padre, item.id);
                                                        }}>
                                                    </SendSharpIcon>
                                                </Tooltip>
                                                <Tooltip title="Cancelar">
                                                    <DoNotDisturbAltSharpIcon
                                                        style={{ marginRight: '10px' }}
                                                        className='icon-color' onClick={(event) => {
                                                            event.stopPropagation();
                                                            onCancel?.(item.padre, item.id);
                                                        }}>
                                                    </DoNotDisturbAltSharpIcon>
                                                </Tooltip>
                                            </Stack>
                                        </TableCell>
                                    </StyledTableRow>
                                )
                            })}
                            {solicitudes.length === 0 && (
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
    );
};

export default SolicitudesTable;
