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
import { getAll, getReporte } from "../../shared/ReportesService";
import { useSnackbar } from "../../hooks/SnackbarProvider/SnackbarProvider";

const Estadistica = () => {

    const { showSnackbar } = useSnackbar();
    const [reports, setReports] = useState([]);
    const { getToken } = useContext(keycloakConf);
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const day = String(today.getDate()).padStart(2, '0');
    const [maxDate, setMaxDate] = useState(`${year}-${month}-${day}`);
    const [initDate, setInitDate] = useState([]);
    const [key, setKey] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsOpenModal] = useState(false);
    const handleOpenModal = () => setIsOpenModal(true);
    const handleCloseModal = () => setIsOpenModal(false);


    useEffect(() => {
        getAllDatesByReporte();
    }, [getToken]);

    const openModalAndSetDates = (key) => {
        setKey(key);
        let fechaInicio = reports.find(report => report.key === key);
        if (key === 'ADOLESCENTES' || (fechaInicio && fechaInicio.date)) {
            if (key === 'ADOLESCENTES') {
                setInitDate(new Date(new Date().getFullYear(), 0, 1).toISOString()
                    .split('T')[0]);
            } else {
                setInitDate(fechaInicio.date);
            }
            handleOpenModal();
        } else {
            showSnackbar('No hay registros disponibles para generar el reporte seleccionado', 'info');
        }
    }

    const getAllDatesByReporte = async () => {
        setLoading(true);
        const token = getToken();
        try {
            const data = await getAll(token);
            setReports(data);
        } catch (error) {
            console.error('Error cargando registros:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStartDate = (value) => {
        setInitDate(value.target.value);
    }

    const updateEndDate = (value) => {
        setMaxDate(value.target.value);
    }

    const handleDownload = async () => {
        setLoading(true);
        if (key && initDate && maxDate) {
            const success = await getReporte(getToken(), key, initDate, maxDate);
            if (!success)
                showSnackbar('Error al generar el reporte', 'error');
        }
        setLoading(false);
    }

    return (
        <form>
            <Grid container>
                {reports.map((option) => (
                    <Grid size={4} sx={{ marginRight: 2, marginLeft: 2, marginTop: 4 }}>
                        <Card sx={{ width: 345 }}>
                            <CardActionArea>
                                <CardContent sx={{ height: '120px;' }}>
                                    <Typography gutterBottom variant="h6" component="div">
                                        <IconButton aria-label="play/pause">
                                            {option.key === 'PENAL' && <BalanceIcon sx={{ height: 30, width: 30 }} />}
                                            {option.key === 'ADOLESCENTES' && <BoyIcon sx={{ height: 30, width: 30 }} />}
                                            {option.key === 'CFM' && <FamilyRestroomIcon sx={{ height: 30, width: 30 }} />}
                                            {option.key === 'LABORAL' && <WorkIcon sx={{ height: 30, width: 30 }} />}
                                            {option.key === 'BANAVIM' && <WomanIcon sx={{ height: 30, width: 30 }} />}
                                            {option.key === 'DIVORCIOS' && <HeartBrokenIcon sx={{ height: 30, width: 30 }} />}
                                        </IconButton>
                                        {option.name}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        {option.description}
                                    </Typography>
                                </CardContent>
                            </CardActionArea>
                            <CardActions>
                                <Button onClick={() => openModalAndSetDates(option.key)} size="small" color="primary">
                                    Descargar
                                </Button>
                            </CardActions>
                        </Card>
                    </Grid>
                ))}
            </Grid>
            <GenericModal isOpen={isModalOpen} handleClose={handleCloseModal} title={"Seleccionar rango de fechas"} >
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <br />
                        <TextField
                            label="Desde:"
                            onChange={updateStartDate}
                            fullWidth
                            type="date"
                            value={initDate}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ max: maxDate }}
                        />
                        <br /><br />
                        <TextField
                            label="Hasta:"
                            onChange={updateEndDate}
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
                                onClick={handleDownload}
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