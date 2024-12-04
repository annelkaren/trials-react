import React from 'react';
import {
    Box,
    Paper,
    styled,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip
} from '@mui/material';
import PaginationGeneric from '../../../components/Pagination/PaginationGeneric';
import text from '../../../assets/Glosario';
import NoteIcon from '@mui/icons-material/Note';
const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
        backgroundColor: theme.palette.action.hover,
    },
    '&:last-child td, &:last-child th': {
        border: 0,
    },
}));

const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(date);
};


const NotificacionTable = ({
    data,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage
}) => {

    const sortedData = [...data].sort((a, b) => new Date(b.fechaPublicacion) - new Date(a.fechaPublicacion));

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
                                <TableCell className='table-header'>{text.NoExpediente}</TableCell>
                                <TableCell className='table-header'>{text.Concepto}</TableCell>
                                <TableCell className='table-header'>{text.Notas}</TableCell>
                                <TableCell className='table-header'>{text.Tipo}</TableCell>
                                <TableCell className='table-header'>{text.FechaPublicacion}</TableCell>
                                <TableCell className='table-header'>{text.FechaResolucion}</TableCell>
                                <TableCell className='table-header'>{text.Acciones}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sortedData.map((item, index) => (
                                <StyledTableRow
                                    key={index}
                                    hover
                                >
                                    <TableCell>{item.expediente}</TableCell>
                                    <TableCell>{item.concepto}</TableCell>
                                    <TableCell>{item.notas}</TableCell>

                                    <TableCell>
                                        {item.tipo
                                            .charAt(0)
                                            .toUpperCase() + item.tipo.slice(1).toLowerCase()
                                                .replace(/_/g, ' ')}
                                    </TableCell>

                                    <TableCell>{formatDate(item.fechaPublicacion)}</TableCell>
                                    <TableCell>{item.fechaResolucion ? formatDate(item.fechaResolucion) : ' '}</TableCell>
                                    <TableCell align="left">
                                        <Tooltip title="Agregar nota">
                                            <NoteIcon className='icon-color' />
                                        </Tooltip>
                                    </TableCell>
                                </StyledTableRow>
                            ))}
                            {sortedData.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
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

export default NotificacionTable;
