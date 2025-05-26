import { Checkbox, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import StyledTableRow from "../../../shared/css/StylesTablesRows";
import { useState } from "react";
import text from "../../../assets/Glosario";

const ProrrogasTable = ({
    bandeja,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    loadBandejaProrrogas,
    loading,
    cartItems,
    setCartItems,
    setSearchQuery,

}) => {
    const [selected, setSelected] = useState([]);

    const handleSelectAll = (event) => {
        if (event.target.checked) {
            const newSelecteds = bandeja
                .map((item) => `${item.carpetaId}-${item.tipoEntrada}`)
                .filter((itemId) => itemId !== null);
            setSelected(newSelecteds);
        } else {
            setSelected([]);
        }
    };

    const isSelected = (carpetaId, tipoEntrada) => {
        const uniqueId = `${carpetaId}-${tipoEntrada}`;
        return selected.indexOf(uniqueId) !== -1;
    };

    const handleSelectRow = (carpetaId, id, tipoEntrada) => {
        const uniqueId = `${carpetaId}-${tipoEntrada}`;
        setSelected((prevSelected) =>
            prevSelected.includes(uniqueId)
                ? prevSelected.filter((selectedId) => selectedId !== uniqueId)
                : [...prevSelected, uniqueId]
        );
    };

    return (

        <Paper sx={{ width: "100%", mb: 2 }}>
            <PaginationGeneric
                pageable={pageable}
                page={page}
                setPage={setPage}
                rowsPerPage={rowsPerPage}
                setRowsPerPage={setRowsPerPage}
            />
            <TableContainer sx={{ maxHeight: 600, overflowY: "auto" }}>
                <Table stickyHeader sx={{ minWidth: 750 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell className="table-header" padding="checkbox">
                                <Checkbox
                                    indeterminate={
                                        selected.length > 0 &&
                                        selected.length < bandeja.length
                                    }
                                    checked={
                                        bandeja.length > 0 &&
                                        selected.length === bandeja.length
                                    }
                                    onChange={handleSelectAll}
                                />
                            </TableCell>
                            <TableCell className="table-header" align="center">
                                {text.NoExpediente}
                            </TableCell>
                            <TableCell className="table-header" align="center">
                                {text.TipoEntrada}
                            </TableCell>
                            <TableCell className="table-header" align="center">
                                {text.Concepto}
                            </TableCell>
                            <TableCell className="table-header" align="center">
                                {text.FechaTurnado}
                            </TableCell>
                            <TableCell className="table-header" align="center">
                                {text.FechaTermino}
                            </TableCell>
                            <TableCell className="table-header" align="center">
                                {text.FechaProrroga}
                            </TableCell>
                            <TableCell className="table-header" align="center">
                                {text.Estatus}
                            </TableCell>
                            <TableCell className="table-header" align="center">
                                {text.Acciones}
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {bandeja.map((item) => {
                            const isItemSelected = isSelected(item.carpetaId);
                            return (
                                <StyledTableRow
                                    key={item.id}
                                    hover
                                    style={{ cursor: "pointer" }}
                                    selected={isSelected(item.carpetaId, item.tipoEntrada)}
                                >
                                    <TableCell padding="checkbox">
                                        <Checkbox
                                            checked={isSelected(item.carpetaId, item.tipoEntrada)}
                                            disabled={item.estatus === "Turnado"}
                                            onClick={(e) => e.stopPropagation()}
                                            onChange={() => handleSelectRow(item.carpetaId, item.id, item.tipoEntrada)}
                                        />
                                    </TableCell>
                                    <TableCell align="center" >
                                        {item.expediente}
                                    </TableCell>
                                    <TableCell align="center" >
                                        {item.tipoEntrada === "Promocion" ? 'Promoción' : item.tipoEntrada}
                                    </TableCell>
                                    <TableCell align="center" >{item.concepto}</TableCell>
                                    <TableCell align="center" >
                                        {new Date(item.fechaTurnado).toLocaleString()}
                                    </TableCell>
                                    <TableCell align="center" >
                                        {item.fechaTermino != null && (new Date(item.fechaTermino).toLocaleString())}
                                        {item.fechaTermino == null && ("-")}
                                    </TableCell>
                                    <TableCell align="center" >
                                        {item.estatus}
                                    </TableCell>
                                    <TableCell align="center">

                                    </TableCell>
                                </StyledTableRow>
                            );
                        })}
                        {bandeja.length === 0 && (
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
    );
}

export default ProrrogasTable;