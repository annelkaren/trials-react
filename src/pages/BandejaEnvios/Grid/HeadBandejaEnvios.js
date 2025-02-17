import { Button, Grid } from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import SearchInput from "../../../components/Search/SearchInput";
import { useEffect, useState } from "react";
import CarritoBandejaEnvios from "./CarritoBandejaEnvios";
import ModalCambioEstatusEnvios from "./ModalCambioEstatusEnvios";
import { useToastAlert } from "../../../components/Alert/ToastAlertSave/ToastAlertSave";
import { hasRole } from "../../../shared/Util";

const HeadBandejaEnvios = ({
    searchQuery,
    setSearchQuery,
    loadBandejaEnvios,
    bandejaEnvios,
    setBandejaEnvios,
    cartItems,
    setCartItems,
    mensajeros
}) => {

    const [isModalOpen, setModalOpen] = useState(false);
    const [ModalCambioEstatusEnviosOpen, setModalCambioEstatusEnviosOpen] = useState(false);
    const [estatusSeleccionado, setEstatusSeleccionado] = useState(null);
    const [mensajeroSeleccionado, setMensajeroSeleccionado] = useState(null);
    const [estatusDisponibles, setEstatusDisponibles] = useState([]);
    const { showSnackbar } = useToastAlert();

    useEffect(() => {
        const isOficialMayorJuzgado = hasRole("OFICIAL_MAYOR_JUZGADO") || hasRole("AUXILIAR_OFICIAL_MAYOR_JUZGADO");
        if (isOficialMayorJuzgado) {
            setEstatusDisponibles([ { id: 0, nombre: "Enviado a la OCP" } ])
            return;
        }

        const isOficialMayorOficialia = hasRole("OFICIAL_MAYOR_OFICIALIA");
        if (isOficialMayorOficialia) {
            setEstatusDisponibles([ 
                { id: 1, nombre: "Recibido en la OCP" },
                { id: 2, nombre: "Enviado al destino" },
                { id: 3, nombre: "Recibido en el destino" },
                { id: 4, nombre: "Digitalizado" }
            ])
            return;
        }

    }, []);

    const handleSubmitSalida = () => {
        if(cartItems.length === 0) {
            showSnackbar("No hay oficios seleccionados", "error");
            return;
        }

        setModalCambioEstatusEnviosOpen(true);
    }

    const handleVerCarrito = () => {
        setModalOpen(true);
    }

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


    return <>
        
        <CarritoBandejaEnvios
            isModalOpen={isModalOpen}
            setModalOpen={setModalOpen}
            cartItems={cartItems}
            handleRemoveFromCart={handleRemoveFromCart}
        />

        <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={12} md={9}>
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


            <Grid item xs={12} sm={12} md={3}>
                <SearchInput
                    placeholder="Buscar folio"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    ariaLabel={"Campo de búsqueda para bandeja de envíos"}
                    tooltipTitle={"Escriba para buscar"}
                    onKeyDown={(e) => e.key === "Enter" && loadBandejaEnvios()}
                ></SearchInput>
            </Grid>
        </Grid>

        <ModalCambioEstatusEnvios
            open={ModalCambioEstatusEnviosOpen}
            onClose={() => setModalCambioEstatusEnviosOpen(false)}
            onConfirm={() => {
                alert("Confirmado")
            }}
            message="¿Está seguro que desea cambiar el estatus de los oficios seleccionados?"
            title="Cambio de estatus"
            confirmationButton="Actualizar estatus"
            closeButton="Cancelar"
            mensajeros={mensajeros}
            estatusDisponibles={estatusDisponibles}
            estatusSeleccionado={estatusSeleccionado}
            setEstatusSeleccionado={setEstatusSeleccionado}
            mensajeroSeleccionado={ mensajeroSeleccionado }
            setMensajeroSeleccionado={ setMensajeroSeleccionado }
        />
    </>
}

export default HeadBandejaEnvios;