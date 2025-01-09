import React, { useContext, useEffect, useState } from 'react';
import { Modal, Box, Typography, TextField, Button, MenuItem, Grid, Select, FormControl, InputLabel } from '@mui/material';
import { getTipoParteByTipoJuicio } from '../../pages/Demanda/DemandaService';
import keycloakConf from '../../api/keycloakConf';

const ModalCreacionParticipantesPenal = ({ open, onClose, onSave, tipoJuicio=307 }) => {
    const [type, setType] = useState('');
    const [role, setRole] = useState('');
    const [personType, setPersonType] = useState('');
    const [firstName, setFirstName] = useState('');
    const [paternalSurname, setPaternalSurname] = useState('');
    const [maternalSurname, setMaternalSurname] = useState('');
    const [pseudonym, setPseudonym] = useState('');
    const [tipoParticipantes, setTipoParticipantes] = useState([]);
    const [rolesParticipantes, setRolesParticipantes] = useState([]);

    const { getToken } = useContext(keycloakConf);
    const token = getToken(); 
    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: "600",
        bgcolor: 'white',
        borderRadius: '8px',
        boxShadow: 24,
        p: 4,
    };

    useEffect(()=> {
        loadData(() => getTipoParteByTipoJuicio(token, tipoJuicio) );
    }, [])

    const loadData  = async (callback) => {
        const response = await callback();
        const participantes = response.filter(item => !item.nombre.includes("-"))
        const roles = response.filter(participante => participante.nombre.includes("-")   );

        setRolesParticipantes(roles);
        setTipoParticipantes(participantes)
    }

    const hasUnsetProperties = (obj) => {
        return Object.values(obj).some(value => value === null || value === undefined || value === "");
    };

    const handleSave = () => {
        // Lógica para guardar la información
        const participante = {
            tipo: type,
            rol:role,
            tipoPersona:personType,
            nombre:firstName,
            apellidoPaterno:paternalSurname,
            apellidoMaterno:maternalSurname,
            pseudonimo: pseudonym
        }

        const isValid = hasUnsetProperties(participante);

        if(isValid){
            //onSave();
            onClose();
            limpiarCampos();
        }
        console.log(isValid);    
        
        

    };

    const limpiarCampos = () => {
        setType("");
        setRole("");
        setPersonType("");
        setFirstName("");
        setPaternalSurname("");
        setMaternalSurname("");
        setPseudonym("");
    }



    return (
        <Modal open={open} onClose={onClose}>
            <Box sx={style}>
                <Typography variant="h6" component="h2" mb={4}>Añadir Participante</Typography>
                <Grid container spacing={2} rowSpacing={2}>

                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <InputLabel id="select-type-label">Tipo</InputLabel>
                            <Select
                                labelId="select-type-label"
                                label="Tipo"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                margin="normal"
                            >
                                { tipoParticipantes.map(participante => {
                                    return <MenuItem key={participante.id} value={participante.id}>{participante.nombre}</MenuItem>
                                }) }
                                
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <InputLabel id="select-role-label">Rol</InputLabel>
                            <Select
                                labelId="select-role-label"
                                label="Rol"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                margin="normal"
                            >
                                 { rolesParticipantes.map(rol => {
                                    return <MenuItem key={rol.id} value={rol.id}>{rol.nombre}</MenuItem>
                                }) }
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <InputLabel id="select-person-type-label">Tipo de persona</InputLabel>
                            <Select
                                labelId="select-person-type-label"
                                label="Tipo de persona"
                                value={personType}
                                onChange={(e) => setPersonType(e.target.value)}
                                fullWidth
                                margin="normal"
                            >
                                <MenuItem value="Física">Física</MenuItem>
                                <MenuItem value="Moral">Moral</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <TextField
                                label="Nombre(s)"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                margin="normal"
                            />
                        </FormControl>
                    </Grid>

                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <TextField
                                label="Apellido paterno"
                                value={paternalSurname}
                                onChange={(e) => setPaternalSurname(e.target.value)}
                                margin="normal"
                            />
                        </FormControl>
                    </Grid>

                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <TextField
                                label="Apellido materno"
                                value={maternalSurname}
                                onChange={(e) => setMaternalSurname(e.target.value)}
                                margin="normal"
                            />
                        </FormControl>
                    </Grid>

                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <TextField
                                label="Pseudónimo"
                                value={pseudonym}
                                onChange={(e) => setPseudonym(e.target.value)}
                                margin="normal"
                            />
                        </FormControl>
                    </Grid>
                </Grid>

                <Button onClick={handleSave} variant="contained" className="button-save" sx={{ mt: 2, float:"left" }}>Guardar</Button>
            </Box>
        </Modal>
    );
};

export default ModalCreacionParticipantesPenal;
