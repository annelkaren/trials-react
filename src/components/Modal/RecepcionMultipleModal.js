import { Modal as MuiModal, Box, Typography, Button, Select, MenuItem, IconButton, Divider, TextField, Grid, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Paper } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useState } from 'react';

const RecepcionMultipleModal = ({ isInterno, isOpen, handleClose, items, handleSave, onRemove }) => {
    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        bgcolor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        p: 4,
        maxWidth: '800px',
        width: '100%',
    };

    const [observaciones, setObservaciones] = useState("");
    const [recomendaciones, setRecomendaciones] = useState("");


    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === "observaciones") {
            setObservaciones(value);
        } else if (name === "recomendaciones") {
            setRecomendaciones(value);
        }
    };

    const handleConfirm = () => {
        alert("Hola");
    }

    const isInternoRender = () => {
        return (<>
            es intenro
        </>)
    }

    const notIsInternoRender = () => {
        return (<>
            <Typography sx={{ mb: 2 }} variant='body1'>Por favor ingrese sus observaciones y recomendaciones para los expedientes seleccionados.</Typography>
            {renderTable()}
            <Grid container spacing={2} sx={{ marginTop: 4 }}>
                <Grid item sm={6}>
                    <TextField
                        label="Observaciones"
                        name="observaciones"
                        fullWidth
                        variant="outlined"
                        value={observaciones}
                        onChange={handleInputChange}
                        helperText={`${observaciones.length}/300 caracteres`}
                        inputProps={{ maxLength: 300 }}
                        multiline
                        rows={3}
                        maxRows={6}
                        FormHelperTextProps={{
                            style: { textAlign: 'right' }
                        }}
                    />
                </Grid>

                <Grid item sm={6}>
                    <TextField
                        label="Recomendaciones"
                        name="recomendaciones"
                        fullWidth
                        variant="outlined"
                        value={recomendaciones}
                        onChange={handleInputChange}
                        helperText={`${recomendaciones.length}/60 caracteres`}
                        inputProps={{ maxLength: 60 }}
                        multiline
                        rows={3}
                        maxRows={6}
                        FormHelperTextProps={{
                            style: { textAlign: 'right' }
                        }}
                    />
                </Grid>
            </Grid>

        </>)
    }

    const renderTable = () => {
        return (
            <TableContainer component={Paper} sx={{ marginBottom: 2 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell align="center">No. Expediente</TableCell>
                            <TableCell align="center">Tipo de entrada</TableCell>
                            <TableCell align="center">Origen</TableCell>
                            <TableCell align="center">Acciones</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.map(item => (
                            <TableRow key={item.id}>
                                <TableCell align="center">{item.expediente}</TableCell>
                                <TableCell align="center">{item.tipoEntrada}</TableCell>
                                <TableCell align="center">{item.origen}</TableCell>
                                <TableCell align="center">
                                    <IconButton
                                        onClick={() => onRemove(item.id)}
                                    >
                                        <CloseIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}

                        {items.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={8} align="center">
                                    No hay registros disponibles.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        )
    }


    return (
        <MuiModal
            open={isOpen}
            onClose={handleClose}
            aria-labelledby="modal-title"
            aria-describedby="modal-description"
        >
            <Box sx={style}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography id="modal-title" variant="h6" component="h2" sx={{ fontWeight: 'bold', color: '#333' }}>
                        Recepción de expedientes
                    </Typography>
                    <IconButton onClick={() => {
                        handleClose();
                    }}>
                        <CloseIcon />
                    </IconButton>
                </Box>

                <Divider sx={{ my: 1 }} />

                {isInterno ? isInternoRender() : notIsInternoRender()}

                <Box display="flex" justifyContent="flex-end" sx={{ mt: 2 }} >
                    <Button
                        variant="outlined"
                        className="button-close"
                        onClick={() => { handleClose(); }}
                        sx={{ mr: 2 }}
                    >
                        Cancelar
                    </Button>
                    <Button
                        variant="contained"
                        className="button-save"
                        onClick={handleConfirm}
                        sx={{ mr: 2 }}
                    >
                        Recibir
                    </Button>
                </Box>
            </Box>


        </MuiModal>
    )

}

export default RecepcionMultipleModal;