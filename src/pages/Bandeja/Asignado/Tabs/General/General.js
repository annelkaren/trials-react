import { Box, Button, Divider, Grid, TextField, Typography } from "@mui/material";
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TablaActores from "./TablaActores";
import { useState } from "react";

const General = () => {
    const [general, setGeneral] = useState({
        tipoProcedimiento: "PROCEDIMIENTOS ESPECIALES",
        tipoJuicio: "Oralidad Familiar (Alimentos)",
        tipoCausa: "Orden de aprensión",
        juezAsignado: "Juan Ramon Santos Ayala",
        fechaPresentacion: "26/12/2024 a las 9:10:00 horas.",
        tipoProcedimientos2: "Jornadas inhumanas, arrendamiento de habitaciones, determinación de anriguedad, pago de prima de antiguerdad, indeminización por caso de muerte.",
        asunto: "texto generico",
        etapaProcesal: "FASE DE AUDIENCIA DE JUICIO",
        tipoDemanda: "Laboral",
        participantes: [
            { tipo: "Actores", data: [{ id: 1, nombre: "Saul Santos Mendoza" }, { id: 2, nombre: "Miguel Lopez Sanchez" }] },
            { tipo: "Demandados", data: [] },
            { tipo: "Tercero Involucrado", data: [] }
        ]
    })
    
    const handleDetalle = () => {

    }


    return <>
        <Button variant="contained" className="button-save" onClick={handleDetalle}>
            Detalle
        </Button>
        <form>
            <Grid container spacing={2} sx={{ mt: 2 }}>

                {general.tipoDemanda === "Laboral" && (
                    <Grid item xs={4}>
                        <TextField
                            label="Tipo de procedimientos:"
                            name="general.tipoProcedimiento"
                            value={general.tipoProcedimiento}
                            fullWidth
                        />

                    </Grid>
                )

                }
                {general.tipoDemanda === "Oralidad" && (
                    <Grid item xs={4}>
                        <TextField
                            label="Tipo de juicio:"
                            name="general.tipoJuicio"
                            fullWidth
                            value={general.tipoJuicio}
                        />

                    </Grid>)
                }


                {general.tipoDemanda === "Penal" && (
                    <Grid item xs={4}>
                        <TextField
                            label="Tipo de causa:"
                            name="general.tipoCausa"
                            fullWidth
                            value={general.tipoCausa}
                        />

                    </Grid>
                )}


                <Grid item xs={4}>
                    <TextField
                        label="Juez Asignado:"
                        name="general.juezAsignado"
                        fullWidth
                        value={general.juezAsignado}
                    />

                </Grid>
                <Grid item xs={4}>
                    <TextField
                        label="Fecha de presentación:"
                        name="general.fechaPresentacion"
                        fullWidth
                        value={general.fechaPresentacion}
                    />

                </Grid>

                {general.tipoDemanda === "Laboral" && (
                    <Grid item xs={4}>

                        <TextField
                            multiline
                            rows={4}
                            variant="outlined"
                            label="Tipo de procedimientos 2:"
                            name="general.tipoProcedimientos2"
                            value={general.tipoProcedimientos2}
                            fullWidth
                        />

                    </Grid>
                )}

                {general.tipoDemanda === "Penal" && (
                    <Grid item xs={4}>
                        <TextField
                            label="Asunto:"
                            name="general.asunto"
                            fullWidth
                            value={general.asunto}
                        />

                    </Grid>
                )}

                <Grid item xs={4}>
                    <TextField
                        label="Etapa procesal:"
                        name="general.etapaProcesal"
                        fullWidth
                        value={general.etapaProcesal}
                    />

                </Grid>

            </Grid>


        </form>

        <Box sx={{ marginTop: 2 }}>
            <Divider />
        </Box>

        <Typography variant="h5">Participantes</Typography>

        {general.participantes.map((participante) => (

            <Accordion>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                >
                    <Typography variant="body1">{participante.tipo}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                   {participante.tipo === "Actores" && (
                        <TablaActores data={ participante.data } />
                   )}
                </AccordionDetails>
            </Accordion>

        ))}

    </>

}

export default General;