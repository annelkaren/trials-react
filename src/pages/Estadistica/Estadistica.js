import { Box, Button, Card, CardActionArea, CardActions, CardContent, Grid, IconButton, TextField, Typography } from "@mui/material";
import FamilyRestroomIcon from '@mui/icons-material/FamilyRestroom';
import BalanceIcon from '@mui/icons-material/Balance';
import BoyIcon from '@mui/icons-material/Boy';
import WorkIcon from '@mui/icons-material/Work';
import WomanIcon from '@mui/icons-material/Woman';
import HeartBrokenIcon from '@mui/icons-material/HeartBroken';
import { useContext, useEffect, useState } from "react";
import GenericModal from "../../components/Modal/Modal";
import keycloakConf from "../../api/keycloakConf";
import { getDatesByReporte } from "../../shared/ReportesService";
import { useSnackbar } from "../../hooks/SnackbarProvider/SnackbarProvider";

const Estadistica = () => {

    const { showSnackbar } = useSnackbar();
    const [dates, setDates] = useState([]);
    const { getToken } = useContext(keycloakConf);
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(today.getDate()).padStart(2, '0');
    const maxDate = `${year}-${month}-${day}`;
    const [initDate, setInitDate] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsOpenModal] = useState(false);
    const handleOpenModal = () => setIsOpenModal(true);
    const handleCloseModal = () => setIsOpenModal(false);


    useEffect(() => {
        getAllDatesByReporte();
    }, [getToken]);

    const openModalAndSetDates = (key) => {
        let fechaInicio = dates.find(date => date.reporte === key);
        if (fechaInicio && fechaInicio.date) {
            setInitDate(fechaInicio.date);
            handleOpenModal();
        } else {
            showSnackbar('No hay registros disponibles para generar el reporte seleccionado', 'info');
        }
    }

    const getAllDatesByReporte = async () => {
        setLoading(true);
        const token = getToken();
        try {
            const dates = await getDatesByReporte(token);
            setDates(dates);
        } catch (error) {
            console.error('Error cargando registros:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (value) => {
        console.log(value);
    }

    return (
        <form>
            <div>
                <Grid container>
                    <Grid size={4} sx={{ marginRight: 2, marginLeft: 2 }}>
                        <Card sx={{ width: 345 }}>
                            <CardActionArea>
                                <CardContent>
                                    <Typography gutterBottom variant="h6" component="div">
                                        <IconButton aria-label="play/pause">
                                            <BalanceIcon sx={{ height: 30, width: 30 }} />
                                        </IconButton>
                                        Penal
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        Impartición De Justicia En Materia Penal <br /><br />
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                            <CardActions>
                                <Button onClick={() => openModalAndSetDates('PENAL')} size="small" color="primary">
                                    Descargar
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                    <Grid size={4} sx={{ marginRight: 2, marginLeft: 2 }}>
                        <Card sx={{ width: 345 }}>
                            <CardActionArea>
                                <CardContent>
                                    <Typography gutterBottom variant="h6" component="div">
                                        <IconButton aria-label="play/pause">
                                            <BoyIcon sx={{ height: 30, width: 30 }} />
                                        </IconButton>
                                        Penal adolescentes
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        Justicia Para Adolescentes <br /><br />
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                            <CardActions>
                                <Button onClick={() => openModalAndSetDates('ADOLESCENTES')} size="small" color="primary">
                                    Descargar
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                    <Grid size={4} sx={{ marginRight: 2, marginLeft: 2 }}>
                        <Card sx={{ width: 345 }}>
                            <CardActionArea>
                                <CardContent>
                                    <Typography gutterBottom variant="h6" component="div">
                                        <IconButton aria-label="play/pause">
                                            <FamilyRestroomIcon sx={{ height: 30, width: 30 }} />
                                        </IconButton>
                                        Civil, Familiar, Mercantil
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        Impartición De Justicia En Materia Civil, Familiar Y Mercantil
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                            <CardActions>
                                <Button onClick={() => openModalAndSetDates('CFM')} size="small" color="primary">
                                    Descargar
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                    <Grid size={4} sx={{ marginRight: 2, marginLeft: 2, marginTop: 4 }}>
                        <Card sx={{ width: 345 }}>
                            <CardActionArea>
                                <CardContent>
                                    <Typography gutterBottom variant="h6" component="div">
                                        <IconButton aria-label="play/pause">
                                            <WorkIcon sx={{ height: 30, width: 30 }} />
                                        </IconButton>
                                        Laboral
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        Registro Administrativo En Materia Laboral (RALAB) INEGI
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                            <CardActions>
                                <Button onClick={() => openModalAndSetDates('LABORAL')} size="small" color="primary">
                                    Descargar
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                    <Grid size={4} sx={{ marginRight: 2, marginLeft: 2, marginTop: 4 }}>
                        <Card sx={{ width: 345 }}>
                            <CardActionArea>
                                <CardContent>
                                    <Typography gutterBottom variant="h6" component="div">
                                        <IconButton aria-label="play/pause">
                                            <WomanIcon sx={{ height: 30, width: 30 }} />
                                        </IconButton>
                                        BANAVIM
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        Órdenes De Protección BANAVIM <br /><br />
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                            <CardActions>
                                <Button onClick={() => openModalAndSetDates('BANAVIM')} size="small" color="primary">
                                    Descargar
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                    <Grid size={4} sx={{ marginRight: 2, marginLeft: 2, marginTop: 4 }}>
                        <Card sx={{ width: 345 }}>
                            <CardActionArea>
                                <CardContent>
                                    <Typography gutterBottom variant="h6" component="div">
                                        <IconButton aria-label="play/pause">
                                            <HeartBrokenIcon sx={{ height: 30, width: 30 }} />
                                        </IconButton>
                                        Divorcios
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        Registro De Divorcios Incausados <br /><br />
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                            <CardActions>
                                <Button onClick={() => openModalAndSetDates("DIVORCIOS")} size="small" color="primary">
                                    Descargar
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                </Grid>
            </div>
            <GenericModal isOpen={isModalOpen} handleClose={handleCloseModal} title={"Seleccionar rango de fechas"} >
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <br />
                        <TextField
                            label="Desde:"
                            name="general.fechaResolucion"
                            onChange={handleInputChange}
                            fullWidth
                            type="date"
                            value={initDate}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ max: maxDate }}
                        />
                        <br /><br />
                        <TextField
                            label="Hasta:"
                            name="general.fechaResolucion"
                            onChange={handleInputChange}
                            fullWidth
                            type="date"
                            value={maxDate}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ max: maxDate }}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <Box sx={{ display: 'flex', justifyContent: 'right', gap: 2 }}>
                            <Button
                                variant="contained"
                                className="button-close"
                                onClick={handleCloseModal}
                            >
                                Cerrar
                            </Button>
                            <Button
                                variant="contained"
                                className="button-save"
                            >
                                Descargar
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            </GenericModal>
        </form>
    );
};

export default Estadistica;