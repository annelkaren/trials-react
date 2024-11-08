import { Autocomplete, Box, Checkbox, Chip, FormControl, FormControlLabel, Grid, InputLabel, MenuItem, Paper, Select, styled, Table, TableBody, TableCell, TableContainer, TableRow, TextField, Tooltip, Typography } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { fetchEtapasProcesaes, fetchPromocionesCarpeta, fetchRubrosAutoComplete, fetchTipoAcuerdos } from "../AcuerdoService";
import keycloakConf from "../../../../../../api/keycloakConf";

const General = ({ formData, setFormData, handleInputChange, errorMessages }) => {
    const { getToken } = useContext(keycloakConf);
    const [etapasProcesales, setEtapasProcesales] = useState([]);
    const [tiposAcuerdos, setTiposAcuerdos] = useState([]);
    const [promociones, setPromociones] = useState([]);
    const [inputValueAutoComplete, setInputValueAutoComplete] = useState('');
    const [rubros, setRubros] = useState([]);
    const [rubroAux, setRubroAux] = useState();
    const tipoJuicio = 100; //debe de enviarse desde el grid
    const StyledTableRow = styled(TableRow)(({ theme }) => ({
        '&:nth-of-type(odd)': {
            backgroundColor: theme.palette.action.hover,
        },
        '&:last-child td, &:last-child th': {
            border: 0,
        },
    }));


    const loadEtapasProcesales = async () => {
        const token = getToken();
        try {
            let etapasProcesales = await fetchEtapasProcesaes(token, tipoJuicio);
            setEtapasProcesales(etapasProcesales);
        } catch (error) {
            console.log(error);
        }
    }

    const loadRubros = async(query="") => {
        const token = getToken();
        try {
            let rubros = await fetchRubrosAutoComplete(token, 0, 200, 51, query); //sustituir 51 por el id principal
            setRubros(rubros.content);
        } catch (error) {
            console.log("Ha ocurrido un error: ", error);
            
        } 
    }

    const loadTipoAcuerdos = async() => {
        const token = getToken();
        try {
            let rubros = await fetchTipoAcuerdos(token, 51); //sustituir 51 por el id principal
            setTiposAcuerdos(rubros);
        } catch (error) {
            console.log("Ha ocurrido un error: ", error);
            
        } 
    }

    const loadPromociones = async() => {
        const token = getToken();
        try {
            let promociones = await fetchPromocionesCarpeta(token, 51); //sustituir 51 por el id principal
            setPromociones(promociones);
            console.log(promociones);
            
            
        } catch (error) {
            console.log("Ha ocurrido un error: ", error);
            
        } 
    }

    useEffect(() => {
        loadEtapasProcesales();
        loadRubros();
        loadTipoAcuerdos();
        loadPromociones();
    }, [])


    const handleAddRubro = (value) => {
        console.log(value);
        
        let rubroSelected = value;
        
        if(rubroSelected){
            let existeRubro = formData.general.rubros.find(element => element.id === rubroSelected.id);

            if(!existeRubro){
                let rubrosTemp = formData.general.rubros;
                rubrosTemp.push(rubroSelected);

                setFormData((prevState) => ({
                    ...prevState,
                    general: {
                        ...prevState.general,
                        rubros: rubrosTemp
                    }
                }))
            }
        }

    }

    const handleEliminarRubro = (rubro) => {
        let rubrosTemp = formData.general.rubros.filter(item => item.id !== rubro.id);

        setFormData((prevState) => ({
            ...prevState,
            general: {
                ...prevState.general,
                rubros: rubrosTemp
            }
        }))
        
    }

    const handleCheckPromocion = (itemPromocion, isChecked) => {

    const tempPromociones = formData.general.promocionesRelacionadas.map(item => 
        item.id === itemPromocion.id ? { ...item, check: isChecked } : item
    );

        setFormData((prevState) => ({
            ...prevState,
            general: {
                ...prevState.general,
                promocionesRelacionadas: tempPromociones
            }
        }));
    };


    return (<>
        <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item sm={4}>
                <FormControl fullWidth variant="outlined">
                    <InputLabel id="select-tipoAcuerdo-label">Tipos de acuerdo:</InputLabel>
                    <Select
                        labelId="select-acuerdo-label"
                        name="general.tipoAcuerdo"
                        value={formData?.general.tipoAcuerdo || ''}
                        onChange={handleInputChange}
                        label="Tipo de Acuerdo"
                        required
                    >
                        {tiposAcuerdos.map((tipoAcuerdo) => (
                            <MenuItem key={tipoAcuerdo.id} value={tipoAcuerdo.id}>
                                {tipoAcuerdo.nombreAcuerdo}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Grid>

            <Grid item sm={4}>
                <TextField
                    label="Fecha de resolución: "
                    name="general.fechaResolucion"
                    onChange={handleInputChange}
                    fullWidth
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    value={formData.general.fechaResolucion}
                />
            </Grid>

            <Grid item sm={4}>
                <FormControl fullWidth variant="outlined">
                    <InputLabel id="select-etapa-procesal-label">Etapas procesales:</InputLabel>
                    <Select
                        labelId="select-etapa-procesa-label"
                        name="general.etapaProcesal"
                        value={formData?.general.etapaProcesal || ''}
                        onChange={handleInputChange}
                        label="Etapas procesales:"
                        required
                    >
                        {etapasProcesales.map((etapaProcesal) => (
                            <MenuItem key={etapaProcesal.id} value={etapaProcesal.id}>
                                {etapaProcesal.etapaProcesal}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Grid>
        </Grid>

        <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item sm={4}>
                <Autocomplete
                    options={ inputValueAutoComplete ? rubros : rubros.slice(0, 20)}
                    getOptionLabel={(option) => option.nombre}
                    value={rubroAux}
                    onChange={ (event, item) => { 
                        handleAddRubro(item); 
                    }  }
                    onInputChange={(event, newInputValue) => {
                        setInputValueAutoComplete(newInputValue);
                        // Opcional: podrías cargar datos adicionales si es necesario
                        // loadRubros(newInputValue);
                    }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Rubros"
                            variant="outlined"
                            error={!!errorMessages.rubros}
                            helperText={errorMessages.rubros}
                        />
                    )}
                />
            </Grid>

            <Grid item sm={8}>

                <Box paddingBottom={2}>
                    <Typography variant="body1">Rubros</Typography>
                    <Paper
                        elevation={1}
                        sx={{ padding: 2, flex: 1, overflowY: "auto" }}
                    >
                        {formData.general.rubros.map((rubro) => (
                            <Chip
                                sx={{ mx: 1, mb: 1 }}
                                key={rubro.id}
                                id={rubro.id}
                                label={rubro.nombre}
                                onDelete={() =>
                                    handleEliminarRubro(rubro)
                                }
                            />
                        ))}
                    </Paper>
                </Box>

            </Grid>

        </Grid>

        <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item sm={8}>
                <Typography variant="body1">Promociones relacionadas</Typography>
                <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                    <Table stickyHeader sx={{ minWidth: 750 }}>

                        <TableBody>
                            {promociones.map((item) => (
                                <StyledTableRow
                                    key={item.id}
                                    hover
                                    style={{ cursor: 'pointer' }}>
                                    <TableCell> <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={item.check}
                                                onChange={(e) => {
                                                    handleCheckPromocion(item, e.target.checked)
                                                }}
                                            />
                                        }
                                    /></TableCell>
                                    <TableCell>{item.nombre}</TableCell>
                                    <TableCell>{item.nombreArchivo}</TableCell>

                                </StyledTableRow>
                            ))}
                            {promociones.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        No hay registros disponibles.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Grid>

            <Grid item sm={4}>
                <Typography variant="body1">Recomendaciones:</Typography>
                <Paper
                    elevation={1}
                    sx={{ padding: 2, flex: 1, overflowY: "auto" }}
                >
                    {formData.general.recomendaciones.map((recomendacion) => (
                        <Typography variant="body1" key={recomendacion}>{recomendacion}</Typography>
                    ))}
                </Paper>
            </Grid>
        </Grid>

    </>)
}

export default General;