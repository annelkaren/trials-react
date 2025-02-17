import { Button, Grid } from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import SearchInput from "../../../components/Search/SearchInput";
import { useState } from "react";
import CarritoBandejaEnvios from "../CarritoBandejaEnvios";

const HeadBandejaEnvios = ({
    searchQuery,
    setSearchQuery,
    loadBandejaEnvios,
    bandejaEnvios,
    setBandejaEnvios,
    cartItems,
    setCartItems
}) => {

    const [isModalOpen, setModalOpen] = useState(false);


    const handleSubmitSalida = () => {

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
    </>
}

export default HeadBandejaEnvios;