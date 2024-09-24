import { Box, Button, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import DeleteIcon from '@mui/icons-material/Delete';

const InstitucionesTable = ({
    instituciones,
    token,
    onDelete,
    onEdit,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage
}) => {
    return (<>
        <Box sx={{ width: '100%' }}>
            <Paper sx={{ width: '100%', mb: 2 }} >
                <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                    <Table sx={{ minWidth: 750 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Nombre</TableCell>
                                <TableCell>Dirección</TableCell>
                                <TableCell>Telefono</TableCell>
                                <TableCell align="left">Acciones rápidas</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {instituciones.map((item) => (
                                <TableRow
                                    key={item.id}
                                    hover
                                    onClick={() => onEdit(item)}
                                    style={{ cursor: 'pointer' }}>
                                    <TableCell>{item.nombre}</TableCell>
                                    <TableCell>{item.domicilio}</TableCell>
                                    <TableCell>{item.telefono}</TableCell>

                                    <TableCell align="left">
                                        <Stack direction="row" spacing={1}>
                                            <Tooltip title="Eliminar">
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    color="error"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        onDelete(item.id, item.nombre);
                                                    }}
                                                >
                                                    <DeleteIcon />
                                                </Button>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>

                                </TableRow>
                            ))}
                            {instituciones.length === 0 && (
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
    </>)
};

export default InstitucionesTable;