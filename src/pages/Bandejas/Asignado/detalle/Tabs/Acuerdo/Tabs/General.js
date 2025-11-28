import { Autocomplete, Box, Checkbox, Chip, FormControl, FormControlLabel, FormHelperText, Grid, InputLabel, MenuItem, Paper, Select, Table, TableBody, TableCell, TableContainer, TableRow, TextField,  Typography } from "@mui/material";
import { useContext, useState } from "react";
import { getDocumento } from "../../../../../Oficios/BandejaOficiosService";
import keycloakConf from "../../../../../../../api/keycloakConf";
import StyledTableRow from "../../../../../../../shared/css/StylesTablesRows";
import { downloadPdf } from "../../../../../../../shared/Util";

const General = ({
    formData,
    setFormData,
    handleInputChange,
    errors,
    etapasProcesales,
    tiposAcuerdos,
    promociones,
    rubros,
    isSentencia,
    isDisabled }) => {

    const [inputValueAutoComplete, setInputValueAutoComplete] = useState('');
    const [rubroAux, setRubroAux] = useState();
    const { getToken } = useContext(keycloakConf);

    const handleAddRubro = (value) => {

        let rubroSelected = value;

        if (rubroSelected) {
            let existeRubro = formData.general.rubros.some(element => element.id === rubroSelected.id);

            if (!existeRubro) {

                setFormData((prevState) => ({
                    ...prevState,
                    general: {
                        ...prevState.general,
                        rubros: [...prevState.general.rubros, rubroSelected.nombre]
                    }
                }))
            }
        }

    }

    const handleEliminarRubro = (rubro) => {
        let rubrosTemp = formData.general.rubros.filter(item => item !== rubro);

        setFormData((prevState) => ({
            ...prevState,
            general: {
                ...prevState.general,
                rubros: rubrosTemp
            }
        }))

    }

    const handleCheckPromocion = (promocion, isChecked) => {

        setFormData(prevFormData => {
            //verificamos si el elemento seleccionado existe en el arreglo de promociones relacionadas:
            const existePromocion = prevFormData.general.promocionesRelacionadas.some(
                item => item.id === promocion.id
            );

            if (existePromocion) {
                // Eliminar la promoción si ya está seleccionada y se desmarca el checkbox
                return {
                    ...prevFormData,
                    general: {
                        ...prevFormData.general,
                        promocionesRelacionadas: prevFormData.general.promocionesRelacionadas.filter(
                            item => item.id !== promocion.id
                        )
                    }
                };
            } else {
                // Agregar la promoción si no existe en el array y se marca el checkbox
                return {
                    ...prevFormData,
                    general: {
                        ...prevFormData.general,
                        promocionesRelacionadas: [
                            ...prevFormData.general.promocionesRelacionadas,
                            promocion
                        ]
                    }
                };
            }
        });
    };

    const handleDownloadPromocion = async (element, item) => {
        let documentoId = element.id;
        
        try {
      
            let documento = await getDocumento(getToken(), documentoId)
            downloadPdf(documento);

        } catch (error) {
            console.log("Error al obtener el oficio");
        }
    }


    return (<>
        <Grid container spacing={2} sx={{ mt: 2 }}>
            {!isSentencia && (
                <Grid item sm={4}>
                    <FormControl fullWidth variant="outlined">
                        <Autocomplete
                            disabled={isDisabled}
                            options={tiposAcuerdos}
                            getOptionLabel={(option) => option.nombreAcuerdo}
                            value={tiposAcuerdos.find(tipoAcuerdo => tipoAcuerdo.nombreAcuerdo === formData?.general.tipoAcuerdo) || null}
                            onChange={(event, newValue) => {
                                handleInputChange({
                                    target: {
                                        name: "general.tipoAcuerdo",
                                        value: newValue ? newValue.nombreAcuerdo : null
                                    }
                                });
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Tipos de acuerdo"
                                    name="general.tipoAcuerdo"
                                    variant="outlined"
                                    error={!!errors["general.tipoAcuerdo"]}
                                    helperText={errors["general.tipoAcuerdo"]}
                                    required
                                />
                            )}
                        />
                    </FormControl>
                </Grid>
            )}


            {isSentencia && (
                <Grid item sm={4}>
                    <FormControl fullWidth variant="outlined">
                        <Autocomplete
                            disabled={isDisabled}
                            options={[
                                { value: "SENTENCIA_DEFINITIVA", label: "Definitiva" },
                                { value: "SENTENCIA_INTERLOCUTORIA", label: "Interlocutora" }
                            ]}
                            getOptionLabel={(option) => option.label}
                            value={[{ value: "SENTENCIA_DEFINITIVA", label: "Definitiva" },
                            { value: "SENTENCIA_INTERLOCUTORIA", label: "Interlocutora" }].find(tipoSentencia => tipoSentencia.value === formData?.general.tipoSentencia) || null}
                            onChange={(event, newValue) => {
                                handleInputChange({
                                    target: {
                                        name: "general.tipoSentencia",
                                        value: newValue ? newValue.value : null
                                    }
                                });
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Tipos de sentencia"
                                    name="general.tipoSentencia"
                                    variant="outlined"
                                    error={!!errors["general.tipoSentencia"]}
                                    helperText={errors["general.tipoSentencia"]}
                                    required
                                />
                            )}
                        />
                        <FormHelperText >{errors["general.tipoSentencia"] || ''}</FormHelperText>
                    </FormControl>
                </Grid>
            )}


            <Grid item sm={4}>
                <TextField
                    label="Fecha de resolución: "
                    name="general.fechaResolucion"
                    onChange={handleInputChange}
                    fullWidth
                    type="date"
                    InputLabelProps={{ shrink: true }}
                    error={!!errors["general.fechaResolucion"]}
                    helperText={errors["general.fechaResolucion"]}
                    value={formData.general.fechaResolucion}
                    disabled={isDisabled}
                />
            </Grid>

            <Grid item sm={4}>
                <FormControl fullWidth variant="outlined">
                    <Autocomplete
                        disabled={isDisabled}
                        options={etapasProcesales}
                        getOptionLabel={(option) => option.etapaProcesal}
                        value={etapasProcesales.find(etapaProcesal => etapaProcesal.etapaProcesal === formData?.general.etapaProcesal) || null}
                        onChange={(event, newValue) => {
                            handleInputChange({
                                target: {
                                    name: "general.etapaProcesal",
                                    value: newValue ? newValue.etapaProcesal : null
                                }
                            });
                        }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Etapas procesales"
                                name="general.etapaProcesal"
                                variant="outlined"
                                error={!!errors["general.etapaProcesal"]}
                                helperText={errors["general.etapaProcesal"]}
                                required
                            />
                        )}
                    />
                    <FormHelperText >{errors["general.etapaProcesal"] || ''}</FormHelperText>
                </FormControl>
            </Grid>
        </Grid>

        {!isSentencia && (
            <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item sm={4}>
                    <Autocomplete
                        options={inputValueAutoComplete ? rubros : rubros.slice(0, 2000)}
                        getOptionLabel={(option) => option.nombre}
                        value={rubroAux}
                        disabled={isDisabled}
                        onChange={(event, item) => {
                            handleAddRubro(item);
                        }}
                        onInputChange={(event, newInputValue) => {
                            setInputValueAutoComplete(newInputValue);
                        }}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Rubros"
                                name="general.rubros"
                                variant="outlined"
                                error={!!errors["general.rubros"]}
                                helperText={errors["general.rubros"]}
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
                                    disabled={isDisabled}
                                    sx={{ mx: 1, mb: 1 }}
                                    key={rubro}
                                    id={rubro}
                                    label={rubro}
                                    onDelete={() =>
                                        handleEliminarRubro(rubro)
                                    }
                                />
                            ))}
                        </Paper>
                    </Box>

                </Grid>

            </Grid>
        )}

        {isSentencia && (
            <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item sm={4}>
                    <FormControl fullWidth variant="outlined">
                        <Autocomplete
                            disabled={isDisabled}
                            options={[
                                { value: "CONDENATORIA", label: "Condenatoria" },
                                { value: "ABSOLUTORIA", label: "Absolutoria" },
                                { value: "DECLARATIVA", label: "Declarativa" },
                                { value: "IMPROCEDENTE", label: "Improcedente" }
                            ]}
                            getOptionLabel={(option) => option.label}
                            value={[{ value: "CONDENATORIA", label: "Condenatoria" },
                            { value: "ABSOLUTORIA", label: "Absolutoria" },
                            { value: "DECLARATIVA", label: "Declarativa" },
                            { value: "IMPROCEDENTE", label: "Improcedente" }].find(tipoResolucion => tipoResolucion.value === formData?.general.tipoResolucion) || null}
                            onChange={(event, newValue) => {
                                handleInputChange({
                                    target: {
                                        name: "general.tipoResolucion",
                                        value: newValue ? newValue.value : null
                                    }
                                });
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Tipo de Resolución"
                                    name="general.tipoResolucion"
                                    variant="outlined"
                                    error={!!errors["general.tipoResolucion"]}
                                    helperText={errors["general.tipoResolucion"]}
                                    required
                                />
                            )}
                        />
                        <FormHelperText >{errors["general.tipoResolucion"] || ''}</FormHelperText>
                    </FormControl>
                </Grid>

                <Grid item sm={8}>
                    <TextField
                        label="Extracto de Sentencia"
                        name="general.extractoSentencia"
                        value={formData?.general.extractoSentencia || ''}
                        onChange={handleInputChange}
                        multiline
                        rows={2}
                        variant="outlined"
                        fullWidth
                        error={!!errors["general.extractoSentencia"]}
                        helperText={errors["gemeral.extractoSentencia"]}
                        disabled={isDisabled}
                        inputProps={{
                            maxLength: 600
                        }}
                    />
                </Grid>
            </Grid>
        )}

        {!isSentencia && (
            <Grid container spacing={2} sx={{ mt: 2 }}>

                <Grid item sm={8}>
                    <TextField
                        label="Resumen"
                        fullWidth
                        name="general.resumen"
                        onChange={(e) => handleInputChange(e)}
                        value={formData.general.resumen}
                        variant="outlined"
                        error={!!errors["general.resumen"]}
                        helperText={errors["general.resumen"]}
                        disabled={isDisabled} />
                </Grid>

                <Grid item sm={4}>
                    <Typography variant="body1">Recomendaciones:</Typography>
                    <Paper elevation={1} sx={{ padding: 2, flex: 1, overflowY: "auto" }}>
                        {formData.general.promocionesRelacionadas.map((promocion) => (
                            <Typography variant="body1" key={promocion.id}>{promocion.recomendacion}</Typography>
                        ))}
                    </Paper>
                </Grid>


            </Grid>
        )}


        <Grid container spacing={2} sx={{ mt: 2 }}>

            <Grid item sm={8}>
                <Typography variant="body1">Promociones relacionadas</Typography>
                <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                    <Table stickyHeader sx={{ minWidth: 750 }}>

                        <TableBody>
                            {promociones.map((promocion) => (
                                <StyledTableRow
                                    key={promocion.id}
                                    hover
                                    style={{ cursor: 'pointer' }}>
                                    <TableCell> <FormControlLabel
                                        control={
                                            <Checkbox
                                                disabled={isDisabled}
                                                checked={formData.general.promocionesRelacionadas.some(
                                                    item => item.id === promocion.id
                                                )}
                                                onChange={(e) => {
                                                    handleCheckPromocion(promocion, e.target.checked)
                                                }}
                                            />
                                        }
                                    /></TableCell>
                                    <TableCell>{promocion.nombre}</TableCell>
                                    <TableCell>
                                        
                                        <Typography
                                            variant="body1"
                                            sx={{
                                                color: "blue",
                                                textDecoration: "underline",
                                                cursor: "pointer",
                                                "&:hover": {
                                                    textDecoration: "none", // Estilo al pasar el mouse
                                                },
                                            }}
                                            onClick={ () => { handleDownloadPromocion(promocion) } }
                                        >
                                            {promocion.nombreArchivo}
                                        </Typography>
                                    </TableCell>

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


        </Grid>



    </>)
}

export default General;
