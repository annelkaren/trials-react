import {
    Box, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Stack, Tooltip,
    Checkbox,
} from '@mui/material';
import PaginationGeneric from '../../../../components/Pagination/PaginationGeneric';
import text from '../../../../assets/Glosario';
import StyledTableRow from '../../../../shared/css/StylesTablesRows';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';

const EnviosTable = ({
    envios,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    selectedIds,
    setSelectedIds,
    onRecibirSingle
}) => {
    const isSelected = (id, tipo) => selectedIds.includes(`${id}-${tipo}`);

    const handleSelectRow = (item) => {
        const { id, tipo } = item;
        const uid = `${id}-${tipo}`;

        setSelectedIds((prev) => {
            const yaEstaba = prev.includes(uid);
            const nuevosIds = yaEstaba
                ? prev.filter((id) => id !== uid)
                : [...prev, uid];
            return nuevosIds;
        });
    };

    const handleSelectAll = (event) => {
        if (event.target.checked) {
            /* IDs y objetos NUEVOS de la página actual */
            const nuevosIds = envios.map((i) => `${i.id}-${i.tipo}`);
            setSelectedIds((prev) => [...new Set([...prev, ...nuevosIds])]);
            console.log(nuevosIds);
        } else {
            /* Des‑checkear sólo lo visible */
            const idsPagina = envios.map((i) => `${i.id}-${i.tipo}`);
            setSelectedIds((prev) => prev.filter((id) => !idsPagina.includes(id)));
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            timeZone: 'UTC'
        }).format(date);
    };

    const pageSelectedCount = envios.filter((item) =>
        selectedIds.includes(`${item.id}-${item.tipo}`)
    ).length;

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
                                <TableCell className="table-header" padding="checkbox">
                                    <Checkbox
                                        indeterminate={
                                            pageSelectedCount > 0 && pageSelectedCount < envios.length
                                        }
                                        checked={
                                            envios.length > 0 && pageSelectedCount === envios.length
                                        }
                                        onChange={handleSelectAll}
                                    />

                                </TableCell>
                                <TableCell className='table-header'>{text.Numero}</TableCell>
                                <TableCell className='table-header'>{text.Juzgado}</TableCell>
                                <TableCell className='table-header'>{text.Tipo}</TableCell>
                                <TableCell className='table-header'>{text.FechaAlta}</TableCell>
                                <TableCell className='table-header'>{text.Anexos}</TableCell>
                                <TableCell className='table-header'>{text.Paquete}</TableCell>
                                <TableCell className='table-header'>{text.Acciones}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>

                            {envios.map((item, index) => {
                                const isItemSelected = isSelected(item.id);
                                return (
                                    <StyledTableRow
                                        key={item.id}
                                        hover
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                                checked={isSelected(item.id, item.tipo)}
                                                onChange={() => handleSelectRow(item)}
                                                onClick={(e) => e.stopPropagation()}

                                            />
                                        </TableCell>
                                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                                        <TableCell>{item.juzgado}</TableCell>
                                        <TableCell>{item.tipoId} </TableCell>
                                        <TableCell>{formatDate(item.fechaAlta)} </TableCell>
                                        <TableCell style={{ whiteSpace: 'pre-line' }}>
                                            {item.anexos}
                                        </TableCell>
                                        <TableCell>{item.paquete}</TableCell>
                                        <TableCell align="center">
                                            <Stack direction="row">
                                                <Tooltip title="Recibir">
                                                    <ArrowDownwardIcon
                                                        style={{ marginRight: '10px' }}
                                                        className='icon-color' onClick={(event) => {
                                                            event.stopPropagation();
                                                            onRecibirSingle(item);
                                                        }}>
                                                    </ArrowDownwardIcon>
                                                </Tooltip>
                                            </Stack>
                                        </TableCell>
                                    </StyledTableRow>
                                )
                            })}
                            {envios.length === 0 && (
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

export default EnviosTable;
