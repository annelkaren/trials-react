import React, { useEffect, useState } from 'react';
import { Modal, Box, Typography, TextField, Button, MenuItem, Grid, Select, FormControl, InputLabel } from '@mui/material';

const ModalCreacionParticipantesPenal = ({ open, onClose }) => {
    const [type, setType] = useState('');
    const [role, setRole] = useState('');
    const [personType, setPersonType] = useState('');
    const [firstName, setFirstName] = useState('');
    const [paternalSurname, setPaternalSurname] = useState('');
    const [maternalSurname, setMaternalSurname] = useState('');
    const [pseudonym, setPseudonym] = useState('');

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
        loadData(() => fetchtipo)
    }, [])

    const handleSave = () => {
        // Lógica para guardar la información
        onClose();
    };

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
                                <MenuItem value="Actor (Víctima en penal)">Actor (Víctima en penal)</MenuItem>
                                <MenuItem value="Demandado (Imputado en penal)">Demandado (Imputado en penal)</MenuItem>
                                <MenuItem value="Ministerio público">Ministerio público</MenuItem>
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
                                <MenuItem value="Actor">Actor</MenuItem>
                                <MenuItem value="Promovente">Promovente</MenuItem>
                                <MenuItem value="Abogado patrono">Abogado patrono</MenuItem>
                                <MenuItem value="Abogado autorizado pero no patrono">Abogado autorizado pero no patrono</MenuItem>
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
