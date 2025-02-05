import { Autocomplete, Breadcrumbs, Button, FormControl, Grid, TextField } from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { fetchJuzgadoActual, fetchJuzgadosAutocomplete } from "../../../shared/services/JuzgadosService";
import keycloakConf from "../../../api/keycloakConf";

const ReasignacionExpediente = () => {
    const [errorMessages, setErrorMessages] = useState([]);
    const [juzgados, setJuzgados] = useState([]);
    const { getToken } = useContext(keycloakConf);
    const [datosValidacion, setDatosValidacion] = useState({
        expediente: "",
        year: "",
        juzgado: ""
    });

    useEffect(() => {
        loadJuzgados();
    },[])

    const handleChangeFieldsValidation = (e) => {

        const { name, value } = e.target;
      
        
        setDatosValidacion(prevData => ({
            ...prevData,
            [name]: value
        }));
        
    }

    const handleValidate = () => {

    }

      const loadJuzgados = async () => {
        try {
          const token = getToken();
          const juzgados =  await fetchJuzgadosAutocomplete(token, 0, 20);
          setJuzgados(juzgados)
          
          return
         

        } catch (error) {
          console.log("Error al obtener los Juzgados");
        }
      };

    return <>
        <Grid className="box-sombra">
            <Breadcrumbs istitulo="true" className="title2"></Breadcrumbs>
            <Grid container spacing={2} sx={{ marginTop: 1 }}>
                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined">
                        <TextField
                            name="expediente"
                            label="Expediente"
                            variant="outlined"
                            fullWidth
                            value={datosValidacion?.expediente || ''}
                            onChange={handleChangeFieldsValidation}
                            error={!!errorMessages?.expediente}
                            helperText={errorMessages?.expediente}
                            onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9a-zA-Z]/g, ''); }}
                        />
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                    <FormControl fullWidth variant="outlined">
                        <TextField
                            name="year"
                            label="Año"
                            variant="outlined"
                            fullWidth
                            value={datosValidacion?.year || ''}
                            onChange={handleChangeFieldsValidation}
                            error={!!errorMessages.year}
                            helperText={errorMessages.year}
                            onInput={(e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); }}
                            inputProps={{ maxLength: 4 }}
                        />
                    </FormControl>
                </Grid>

                <Grid item xs={12} sm={6} md={4}>
                
                        <Autocomplete
                            options={juzgados.sort((a, b) => a.materia.localeCompare(b.materia))}
                            getOptionLabel={(option) => option.nombre || ''}
                            groupBy={(option) => option.materia}
                            value={datosValidacion?.juzgado || null}
                            onChange={(e, value) =>  handleChangeFieldsValidation({
                                target: {
                                    name: "juzgado",
                                    value: value
                                }
                            })}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Juzgado"
                                    name="juzgado"
                                    variant="outlined"
                                    error={!!errorMessages.juzgado}
                                    helperText={errorMessages.juzgado}
                                />
                            )}
                        />
                 
                </Grid>
                
                    <Grid container spacing={2} sx={{ marginTop: 2, marginBottom: 6, marginLeft: 1 }} >
                        <Grid item xs={12}>
                            <Button
                                className='button-validation'
                                variant="contained"
                                color="primary"
                                onClick={handleValidate}
                            >
                                Validar
                            </Button>
                        </Grid>
                    </Grid>
            </Grid>
        </Grid>
    </>
}

export default ReasignacionExpediente;