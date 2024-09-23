import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";

const InstitucionesTable = ({
    instituciones,
    token,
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

                                    <TableCell>
                                        acciones rapidas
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