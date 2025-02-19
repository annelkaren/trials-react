import { Box, Grid } from "@mui/material"
import Breadcrumbs from "../../components/Breadcrumb/breadcrumbs";
import { useContext, useEffect, useState } from "react";
import { fetchGetBandejaSalida, fetchGetMensajeros } from "./BandejaEnviosService";
import keycloakConf from "../../api/keycloakConf";
import RefreshButton from "../../components/Button/RefreshButton";
import AddCartButton from "../../components/Button/AddCartButton";
import { useToastAlert } from "../../components/Alert/ToastAlertSave/ToastAlertSave";
import HeadBandejaEnvios from "./Grid/HeadBandejaEnvios";
import TableBandejaEnvios from "./Grid/TableBandejaEnvios";
import { hasRole } from "../../shared/Util";

const BandejaEnvios = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [mensajeros, setMensajeros] = useState([]);
    const [bandejaEnvios, setBandejaEnvios] = useState([]);
    const { getToken } = useContext(keycloakConf);
    const [pageable, setPageable] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [selected, setSelected] = useState([]);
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


    const loadMensajeros = async () => {
        const token = getToken();
        const response = await fetchGetMensajeros(token);
        setMensajeros(response);
    }

    const loadBandejaEnvios = async () => {

        try {
            const token = getToken();
            const response = await fetchGetBandejaSalida(
                token,
                page,
                rowsPerPage,
                "",
                searchQuery
            );
            setBandejaEnvios(response.content);
            setPageable(response.page);
            setCartItems([]);

            if (response.content.length === 0) {
                showSnackbar('Oficio no encontrado', 'error');
                return
            }
            if(searchQuery !== ""){
                showSnackbar("Oficio encontrado", "success")
            }
            
        } catch (error) {
            showSnackbar("Ha ocurrido un error al listar los oficios.", "error")
        }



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

        <HeadBandejaEnvios
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            loadBandejaEnvios={loadBandejaEnvios}
            bandejaEnvios={bandejaEnvios}
            setBandejaEnvios={setBandejaEnvios}
            cartItems={cartItems}
            setCartItems={setCartItems}
            mensajeros={mensajeros}
        />

        <Grid container>
            <Grid item xs={12}>
                <Breadcrumbs istitulo={true} ></Breadcrumbs>
            </Grid>
            <Box mb={2} display="flex" alignItems="center">
                <Box display="flex" alignItems="center" sx={{ marginLeft: 1 }}>
                    <RefreshButton onClick={loadBandejaEnvios} />
                </Box>

                {hasRole("OFICIAL_MAYOR_OFICIALIA") && (

                    <Box display="flex" alignItems="center" sx={{ ml: 1 }}>
                        <AddCartButton onClick={addToCarrito} />
                    </Box>
                )}
            </Box>

            <TableBandejaEnvios
                pageable={pageable}
                page={page}
                setPage={setPage}
                rowsPerPage={rowsPerPage}
                setRowsPerPage={setRowsPerPage}
                bandejaEnvios={bandejaEnvios}
                cartItems={cartItems}
                setCartItems={setCartItems}
                selected={selected}
                setSelected={setSelected}
                loadBandejaEnvios={loadBandejaEnvios}
            />

        </Grid>
    </>
}

export default BandejaEnvios;