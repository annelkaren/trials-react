import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Acciones from "../../../components/Acciones/Acciones";
import { Autocomplete, Button, Grid, TextField } from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import FormDemanda from "./FormDemanda";
import FormDemandaFamiliar from "./FormFamiliar/FormDemandaFamiliar";

export default function FormDemandaPadre() {
    const location = useLocation();
    const navigate = useNavigate();
    const { datos, nombreJuicio, materia, juicioId } = location.state || {};
    const [tipoDemandaSeleccionada, setTipoDemandaSeleccionada] = useState();
    const [tiposDemandas, setTiposDemandas] = useState([]);
    const [guardarFuncion, setGuardarFuncion] = useState(() => () => { });
    const [enableChangeTipoDemanda, setEnableChangeTipoDemanda] = useState(true);
    const [saveDemandaLocalStorage, setSaveLocalStorage] = useState(() => {});

    useEffect(() => {
        mapTiposJucioGroupByMaterias();
    }, [])

    useEffect(() => {
        if (tipoDemandaSeleccionada) {
            renderComponenteDemanda();
        }
    }, [tipoDemandaSeleccionada]);


    const saveInStorage = (form) => {

    }

    const mapTiposJucioGroupByMaterias = () => {
        let nuevoArray = datos.flatMap(item =>
            item.juicios.map(juicio => ({
                juicioId: juicio.id,
                nombreJuicio: juicio.nombre,
                materiaId: juicio.materiaRecord.id,
                nombreMateria: juicio.materiaRecord.nombre,
                tipoSistemaId: juicio.tipoSistemaRecord.id,
                nombreTipoSistema: juicio.tipoSistemaRecord.nombre
            }))
        );

        const tipoJuicioSeleccionado = nuevoArray.find(item => item.juicioId === juicioId);

        setTipoDemandaSeleccionada(tipoJuicioSeleccionado);
        setTiposDemandas(nuevoArray)
    }

    // Función para manejar el botón "Guardar"
    const handleButtonClick = () => {
        if (guardarFuncion) {
            guardarFuncion(); // Llama la función `save` específica del componente hijo.
        } else {
            console.log("No se ha definido una función de guardado específica.");
        }
    };

    const handleChangeTipoDemanda = (event, value) => {
        saveDemandaLocalStorage();
        setTipoDemandaSeleccionada(value);
    }

    // Renderizar el componente hijo según el tipo de juicio seleccionado
    const renderComponenteDemanda = () => {
        if (!tipoDemandaSeleccionada || !tipoDemandaSeleccionada.nombreMateria) {
            return null; // No renderiza nada si no hay un tipo de demanda seleccionado
        }

        console.log(tipoDemandaSeleccionada);
        

        const demandaGeneral = <FormDemanda
            onSave={setGuardarFuncion}
            juicioId={juicioId}
            nombre={nombreJuicio}
            materia={materia}
            selectCambioDemanda={renderComponentChangeDemanda}
            setSaveLocalStorage={setSaveLocalStorage}
            tipoDemandaSeleccionada={tipoDemandaSeleccionada}></FormDemanda>;

        const demandaFamiliar = <FormDemandaFamiliar 
            onSave={setGuardarFuncion}
            juicioId={juicioId}
            selectCambioDemanda={renderComponentChangeDemanda}
            data={null}
            handleEditDemanda={false}
            setSaveLocalStorage={setSaveLocalStorage}
            tipoDemandaSeleccionada={tipoDemandaSeleccionada}
            />

        switch (tipoDemandaSeleccionada.nombreMateria.toLowerCase()) {
            case "penal":
            case "justicia para adolescentes (oral)":
                return <p>DEMANDA PENAL</p>
            case "familiar":
                if (tipoDemandaSeleccionada.nombreTipoSistema === "Oral") {
                    return demandaFamiliar;
                }
                return demandaGeneral
            default:
                return demandaGeneral
        }
    };

    const renderComponentChangeDemanda = () => {
        return (<Grid container spacing={2}>
            <Grid item xs={3} sm={3} md={3}>
                <Autocomplete
                    options={tiposDemandas.sort((a, b) => a.nombreMateria.localeCompare(b.nombreMateria))}
                    getOptionLabel={(option) => option.nombreJuicio || ''}
                    groupBy={(option) => option.nombreMateria}
                    value={tipoDemandaSeleccionada || null}
                    onChange={handleChangeTipoDemanda}
                    disabled={enableChangeTipoDemanda}
                    disableClearable
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            variant="standard"
                        />
                    )}
                />

            </Grid>

            <Grid item xs={1} sm={1} md={1}>
                <Button onClick={() => setEnableChangeTipoDemanda(!enableChangeTipoDemanda)}>
                    <EditIcon />
                </Button>

            </Grid>
        </Grid>)
    }


    return (<>
        <Acciones accion1={handleButtonClick} accion2={() => navigate("/api/workflow/demanda")} />
        {renderComponenteDemanda()}
    </>)
}