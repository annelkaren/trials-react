import { Box, Button, Card, Checkbox, Divider, FormControlLabel, Grid, Typography } from "@mui/material";
import { useState } from "react";

const Recepcion = () => {

    const [formData, setFormData] = useState({
        folio: "",
        expediente: "",
        tipo: "",
        digitalizacion: "",
        anexos: [{ id:1, recibido:1, descripcion:"CURP" }, { id:2, recibido:0, descripcion:"INE" }]
    })

    const handleSubmit = () => {

    }

    const onCancel = () => {

    }

    const setAnexoRecibido = (e, anexoId) => {
        const recibido = e.target.checked ? 1 : 0;
    
        setFormData(prevState => ({
            ...prevState,
            anexos: prevState.anexos.map(anexo => 
                anexo.id === anexoId ? { ...anexo, recibido } : anexo
            )
        }));
    };

    return <>
        <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={4}>
                    <Button type="submit" variant="contained" color="success">
                        Recibir
                    </Button>
                    <Button
                        type="button"
                        variant="contained"
                        color="error"
                        onClick={onCancel}
                        style={{ marginLeft: "10px" }}
                    >
                        Cerrar
                    </Button>
                </Grid>
            </Grid>
        </form>
        <Box sx={{ marginTop: 2 }}>
            <Divider />
        </Box>

        <Grid container spacing={2} sx={{ marginTop: 1 }}>
            <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body1">{`Folio: ${formData.folio}`}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body1">{`Expediente: ${formData.expediente}`}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body1">{`Tipo: ${formData.tipo}`}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
                <Typography variant="body1">{`Digitalización: ${formData.digitalizacion}`}</Typography>
            </Grid>
        </Grid>

        <Box sx={{ marginTop: 2 }}>
            <Divider />
        </Box>

        <Typography variant="h5">Anexos: </Typography>
        <Card variant="outlined">
            {formData.anexos.map((anexo) => (

                <Grid item xs={3} key={anexo.id}>
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={anexo.recibido === 1}
                                onChange={(e) => setAnexoRecibido(e, anexo.id)}
                                color="primary"
                            />
                        }
                        label={anexo.descripcion}
                    />
                </Grid>
            ))}
        </Card>

    </>
}

export default Recepcion;