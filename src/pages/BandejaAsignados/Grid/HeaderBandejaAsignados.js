import React, { useState, useEffect, useContext } from "react";
import {
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Grid,
  Button,
  FormHelperText,
  Stack,
  Paper
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import SearchInput from "../../../components/Search/SearchInput";
import keycloakConf from "../../../api/keycloakConf";
import { fetchEncargadosCarrito } from "../../../shared/services/PersonasService";
import { styled } from '@mui/material/styles';

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'center',
  color: theme.palette.text.secondary,
  ...theme.applyStyles('dark', {
    backgroundColor: '#1A2027',
  }),
  borderRadius: 0,
  boxShadow: 'none',
  width: '33%'
}));

const HeaderBandejaAsignados = ({
  errorMessages,
  loadBandejas,
  folioEscaneado,
  searchQuery,
  setSearchQuery,
  encargadosCarrito,
  setEncargadosCarrito,
  setDrawerOpen,
  setDialogOpen
}) => {
  const navigate = useNavigate();
  const { getToken } = useContext(keycloakConf);

  const [formData, setFormData] = useState({
    expediente: "",
    año: "",
    respEntrega: null,
  });

  useEffect(() => {
    loadEncargadosCarrito();
  }, [getToken]);

  const loadEncargadosCarrito = async () => {
    try {
      const token = getToken();
      const encargados = await fetchEncargadosCarrito(token);
      setEncargadosCarrito(encargados || []);
    } catch (error) {
      console.log("Error al obtener los Encargados Carrito");
    }
  };

  const handleSubmitSalida = async (e) => {
    setDialogOpen(true);
  };

  const handleCancel = () => {
    navigate("/");
  };

  const handleVerCarrito = () => {setDrawerOpen(true);};

  const handleResponsableChange = (event) => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      respEntrega: { id: event.target.value },
    }));
  };

  return (
    <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} sm={12} md={2}>
          <Button
            variant="contained"
            color="error"
            onClick={handleCancel}
            style={{ marginLeft: "10px" }}
          >
            Cerrar
          </Button>
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          <Stack direction="row" spacing={1}>
            <Item>Termino rebasado</Item>
            <Item>Termino en 24 horas</Item>
            <Item>Termino en 3 días</Item>
          </Stack>
        </Grid>


        <Grid item xs={12} sm={12} md={4}>
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar "
            ariaLabel="Campo de busqueda para bandeja de asignados"
            tooltipTitle="Escriba para buscar"
            onKeyDown={(e) => e.key === "Enter" && loadBandejas()}
          />
        </Grid>
      </Grid>
  );
};

export default HeaderBandejaAsignados;
