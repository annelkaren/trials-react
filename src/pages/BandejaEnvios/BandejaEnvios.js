import { Button, Checkbox, FormControl, FormHelperText, Grid, InputLabel, MenuItem, Select, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material"
import Breadcrumbs from "../../components/Breadcrumb/breadcrumbs";
import { useContext, useEffect, useState } from "react";
import SearchInput from "../../components/Search/SearchInput";
import Glosario from "../../assets/Glosario";
import { fetchGetBandejaSalida, fetchGetMensajeros } from "./BandejaService";
import keycloakConf from "../../api/keycloakConf";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";

const BandejaEnvios = () => {
    const [tabValue, setTabValue] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [mensajeros, setMensajeros] = useState([]);
    const [bandejaEnvios, setBandejaEnvios] = useState([]);
    const [selected, setSelected] = useState([]);
    const [errorMessages, setErrorMessages] = useState({});
    const [encargadosCarrito, setEncargadosCarrito] = useState([]);
    const { getToken } = useContext(keycloakConf);
    const [selectedAllBandejaEnviados, setSelectedAllBandejaEnviados] = useState(false);
    const [formData, setFormData] = useState({
        respEntrega: null
    });

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);

    }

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
        const token = getToken();
        const response = await fetchGetBandejaSalida(token, "");
        setBandejaEnvios(response.content);
        
    }

    const loadData = () => {

    }

    const handleSubmitSalida = () => {

    }

    const handleVerCarrito = () => {

    }

    const handleResponsableChange = (e) => { }

    return <>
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

            <Grid item xs={12}>
                <TableContainer sx={{ maxHeight: 600, overflowY: "auto", mt: 2 }}>
                    <Table stickyHeader sx={{ minWidth: 750 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell className="table-header"><Checkbox value={selectedAllBandejaEnviados}></Checkbox></TableCell>
                                <TableCell className="table-header">{Glosario.Salida}</TableCell>
                                <TableCell className="table-header">{Glosario.Recepcion}</TableCell>
                                <TableCell className="table-header">{Glosario.Origen}</TableCell>
                                <TableCell className="table-header">{Glosario.Mensajero}</TableCell>
                                <TableCell className="table-header">{Glosario.Estatus}</TableCell>
                                <TableCell className="table-header">{Glosario.Acciones}</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {bandejaEnvios.length > 0 ? (
                                bandejaEnvios.map((oficio) => (
                                    <TableRow key={oficio.documentoId} hover>
                                        <TableCell><Checkbox></Checkbox></TableCell>
                                        <TableCell>{oficio.salida}</TableCell>
                                        <TableCell>{oficio.recepcion}</TableCell>
                                        <TableCell>{oficio.origen}</TableCell>
                                        <TableCell>{oficio.mensajero}</TableCell>
                                        <TableCell>{oficio.estatus}</TableCell>
                                        <TableCell>
                                            acciones
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">No hay oficios de salida</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Grid>


        </Grid>
    </>
}

export default BandejaEnvios;