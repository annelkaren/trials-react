import { Box, Button, Checkbox, FormControl, FormHelperText, Grid, InputLabel, MenuItem, Paper, Select, styled, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material"
import Breadcrumbs from "../../components/Breadcrumb/breadcrumbs";
import { useContext, useEffect, useState } from "react";
import SearchInput from "../../components/Search/SearchInput";
import Glosario from "../../assets/Glosario";
import { fetchGetBandejaSalida, fetchGetMensajeros } from "./BandejaService";
import keycloakConf from "../../api/keycloakConf";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import PaginationGeneric from "../../components/Pagination/PaginationGeneric";
import CarritoBandejaEnvios from "./CarritoBandejaEnvios";
import RefreshButton from "../../components/Button/RefreshButton";
import AddCartButton from "../../components/Button/AddCartButton";
import { useToastAlert } from "../../components/Alert/ToastAlertSave/ToastAlertSave";

const BandejaEnvios = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [mensajeros, setMensajeros] = useState([]);
    const [bandejaEnvios, setBandejaEnvios] = useState([]);
    const [errorMessages, setErrorMessages] = useState({});
    const { getToken } = useContext(keycloakConf);
    const [selectedAllBandejaEnviados, setSelectedAllBandejaEnviados] = useState(false);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [selected, setSelected] = useState([]);
    const isSelected = (id) => selected.indexOf(id) !== -1;
    const [isModalOpen, setModalOpen] = useState(false);
    const [cartItems, setCartItems] = useState([]);
    const [toastOpen, setToastOpen] = useState(false);
    const [formData, setFormData] = useState({
        respEntrega: null
    });

    const { showSnackbar } = useToastAlert();
    useEffect(() => {
        loadMensajeros();
        loadBandejaEnvios();
    }, []);
    const StyledTableRow = styled(TableRow)(({ theme }) => ({
        "&:nth-of-type(odd)": {
            backgroundColor: theme.palette.action.hover,
        },
        "&:last-child td, &:last-child th": {
            border: 0,
        },
    }));

    const remainingItems = bandejaEnvios.filter((item) => !cartItems.includes(item));

    const loadMensajeros = async () => {
        const token = getToken();
        const response = await fetchGetMensajeros(token);
        setMensajeros(response);
    }

    const loadBandejaEnvios = async () => {
        const token = getToken();
        const response = await fetchGetBandejaSalida(token,
            page,
            rowsPerPage,
            "",
            "",
            searchQuery
        );
        setBandejaEnvios(response.content);
        setPageable(response.page);

    }

    const loadData = () => {

    }

    const handleSubmitSalida = () => {

    }

    const handleResponsableChange = (e) => { }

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

    const handleRemoveFromCart = (documentoId) => {
        const updatedCartItems = cartItems.filter((item) => item.documentoId !== documentoId);
        setCartItems(updatedCartItems);
        const removedItem = cartItems.find((item) => item.movid === documentoId);
        if (
            removedItem &&
            !bandejaEnvios.some((item) => item.movid === removedItem.movid)
        ) {
            setBandejaEnvios((prevBandejas) => [...prevBandejas, removedItem]);
        }
    };

    const handleVerCarrito = () => {
        setModalOpen(true);
    }

    const addToCarrito = () => {
        const selectedItems = bandejaEnvios.filter((item) =>
            selected.includes(item.documentoId)
        );

        const newItemsToAdd = selectedItems.filter(
            (item) => !cartItems.some((cartItem) => cartItem.documentoId === item.documentoId)
        );

        setCartItems([...cartItems, ...newItemsToAdd]);
        setSelected([]);

        if (newItemsToAdd.length > 0) {
            showSnackbar("Se agregaron " + newItemsToAdd.length + " registros al carrito.", 'success');
        } else {
            showSnackbar("Ningun registro seleccionado.", 'error');
        }
        setToastOpen(true);
    };


    return <>
        <CarritoBandejaEnvios
            isModalOpen={isModalOpen}
            setModalOpen={setModalOpen}
            cartItems={cartItems}
            handleRemoveFromCart={handleRemoveFromCart}
        />



        <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={12} md={5}>
                <Button
                    type="button"
                    onClick={handleSubmitSalida}
                    variant="contained"
                    className="button-save"
                    style={{ textTransform: "none" }}
                >
                    Cambio de estatus
                </Button>
                <Button
                    className='button-validation'
                    variant="contained"
                    onClick={handleVerCarrito}
                    style={{ marginLeft: "10px", textTransform: "none" }}
                >
                    <AddShoppingCartIcon sx={{ mr: 1 }} /> Oficios
                </Button>
            </Grid>

            <Grid item xs={12} sm={12} md={4} sx={{ paddingRight: { md: 4, xs: 0 } }}>
                <FormControl
                    fullWidth
                    variant="outlined"
                    error={!!errorMessages.respEntrega}
                >
                    <InputLabel id="select-responsable-entrega-label">Responsable de la entrega</InputLabel>
                    <Select
                        labelId="select-responsable-entrega-label"
                        value={formData?.respEntrega?.id || ""}
                        onChange={handleResponsableChange}
                        label="Responsable de la entrega"
                        required
                    >
                        {mensajeros.map((mensajero) => (
                            <MenuItem key={mensajero.id} value={mensajero.id}>
                                {mensajero.nombre}
                            </MenuItem>
                        ))}
                    </Select>
                    {errorMessages.respEntrega && (
                        <FormHelperText>{errorMessages.respEntrega}</FormHelperText>
                    )}
                </FormControl>
            </Grid>

            <Grid item xs={12} sm={12} md={3}>
                <SearchInput
                    placeholder="Buscar folio"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    ariaLabel={"Campo de búsqueda para bandeja de envíos"}
                    tooltipTitle={"Escriba para buscar"}
                    onKeyDown={(e) => e.key === "Enter" && loadData()}
                ></SearchInput>
            </Grid>
        </Grid>

        <Grid container>
            <Grid item xs={12}>
                <Breadcrumbs istitulo={true} ></Breadcrumbs>
            </Grid>
            <Box mb={2} display="flex" alignItems="center">
                <Box display="flex" alignItems="center" sx={{ marginLeft: 1 }}>
                    <RefreshButton onClick={loadBandejaEnvios} />
                </Box>

                <Box display="flex" alignItems="center" sx={{ ml: 1 }}>
                    <AddCartButton onClick={addToCarrito} />
                </Box>
            </Box>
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
                                        <TableCell className="table-header" padding="checkbox">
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
                                        <TableCell className="table-header">{Glosario.Folio}</TableCell>
                                        <TableCell className="table-header">{Glosario.Destino}</TableCell>
                                        <TableCell className="table-header">{Glosario.Origen}</TableCell>
                                        <TableCell className="table-header">{Glosario.Mensajero}</TableCell>
                                        <TableCell className="table-header">{Glosario.Estatus}</TableCell>
                                        <TableCell className="table-header">{Glosario.Acciones}</TableCell>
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
                                                <TableCell padding="checkbox">
                                                    <Checkbox
                                                        checked={isItemSelected}
                                                        onChange={() => handleSelectRow(item.documentoId)}
                                                    />
                                                </TableCell>
                                                <TableCell align="center">
                                                    {item.folio}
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


        </Grid>
    </>
}

export default BandejaEnvios;