import { Box, Checkbox, Grid, Paper, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import Glosario from "../../../assets/Glosario";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";

const TableBandejaEnvios = ({
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    bandejaEnvios,
    cartItems,
    setCartItems,
    selected,
    setSelected

}) => {

    const isSelected = (id) => selected.indexOf(id) !== -1;
    
    
    const StyledTableRow = styled(TableRow)(({ theme }) => ({
        "&:nth-of-type(odd)": {
            backgroundColor: theme.palette.action.hover,
        },
        "&:last-child td, &:last-child th": {
            border: 0,
        },
    }));

    const remainingItems = bandejaEnvios.filter((item) => !cartItems.includes(item));

    const handleSelectRow = (id) => {
        const selectedIndex = selected.indexOf(id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, id);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selected.slice(1));
        } else if (selectedIndex === selected.length) {
            newSelected = newSelected.concat(selected.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selected.slice(0, selectedIndex),
                selected.slice(selectedIndex + 1)
            );
        }

        setSelected(newSelected);
    };

    const handleSelectAll = (event) => {
        if (event.target.checked) {
            const newSelecteds = bandejaEnvios.map((item) => item.documentoId);
            setSelected(newSelecteds);
        } else {
            setSelected([]);
        }
    };

    const handleSingleAddCarrito = (documentoId) => {
        const itemToAdd = bandejaEnvios.find((item) => item.documentoId === documentoId);
        const isItemInCart = cartItems.some((cartItem) => cartItem.documentoId === documentoId);
        if (!isItemInCart && itemToAdd) {
            setCartItems([...cartItems, itemToAdd]);
        }
    };

    return <>
        <Grid item xs={12}>
            <Box sx={{ width: "100%" }}>
                <Paper sx={{ width: "100%", mb: 2 }}>
                    <TableContainer sx={{ maxHeight: 600, overflowY: "auto", mt: 2 }}>
                        <PaginationGeneric
                            pageable={pageable}
                            page={page}
                            setPage={setPage}
                            rowsPerPage={rowsPerPage}
                            setRowsPerPage={setRowsPerPage}
                        />
                        <Table stickyHeader sx={{ minWidth: 750 }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell className="table-header" padding="checkbox"  align="center">
                                        <Checkbox
                                            indeterminate={
                                                selected.length > 0 &&
                                                selected.length < remainingItems.length
                                            }
                                            checked={
                                                remainingItems.length > 0 &&
                                                selected.length === remainingItems.length
                                            }
                                            onChange={handleSelectAll}
                                        />
                                    </TableCell>
                                    <TableCell className="table-header"  align="center">{Glosario.Folio}</TableCell>
                                    <TableCell className="table-header"  align="center">{Glosario.Destino}</TableCell>
                                    <TableCell className="table-header"  align="center">{Glosario.Origen}</TableCell>
                                    <TableCell className="table-header"  align="center">{Glosario.Mensajero}</TableCell>
                                    <TableCell className="table-header"  align="center">{Glosario.Estatus}</TableCell>
                                    <TableCell className="table-header"  align="center">{Glosario.Acciones}</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>

                                {remainingItems.map((item) => {
                                    const isItemSelected = isSelected(item.documentoId);
                                    return (
                                        <StyledTableRow
                                            key={item.documentoId}
                                            hover
                                            style={{ cursor: "pointer" }}
                                            selected={isItemSelected}
                                            onClick={() => handleSelectRow(item.documentoId)}
                                        >
                                            <TableCell padding="checkbox" >
                                                <Checkbox
                                                    checked={isItemSelected}
                                                    onChange={() => handleSelectRow(item.documentoId)}
                                                />
                                            </TableCell>
                                            <TableCell align="center">
                                                {item.documentoId}
                                            </TableCell>
                                            <TableCell align="center">
                                                {item.destino}
                                            </TableCell>
                                            <TableCell align="center">
                                                {item.origen}
                                            </TableCell>
                                            <TableCell align="center">
                                                {item.mensajero}
                                            </TableCell>
                                            <TableCell align="center">
                                                {item.estatus}
                                            </TableCell>
                                            <TableCell align="center">
                                                <Tooltip title="Agregar al carrito">
                                                    <AddShoppingCartIcon
                                                        className="icon-color"
                                                        onClick={() =>
                                                            handleSingleAddCarrito(item.documentoId)
                                                        }
                                                    />
                                                </Tooltip>
                                            </TableCell>
                                        </StyledTableRow>
                                    )
                                })}

                                {remainingItems.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={8} align="center">
                                            No hay registros disponibles.
                                        </TableCell>
                                    </TableRow>
                                )}


                            </TableBody>
                        </Table>
                        <PaginationGeneric
                            pageable={pageable}
                            page={page}
                            setPage={setPage}
                            rowsPerPage={rowsPerPage}
                            setRowsPerPage={setRowsPerPage}
                        />
                    </TableContainer>
                </Paper>
            </Box>

        </Grid>
    </>
}


export default TableBandejaEnvios;