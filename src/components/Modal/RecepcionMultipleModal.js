import { Modal as MuiModal, Box, Typography, Button, IconButton, Divider, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Paper } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { UpdateEstatusAnexos } from '../../pages/Bandeja/BandejaService';
import keycloakConf from '../../api/keycloakConf';
import { useContext } from 'react';


const RecepcionMultipleModal = ({ isInterno, isOpen, handleClose, items }) => {
    const style = {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        bgcolor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        p: 4,
        maxWidth: '900px',
        width: '100%',
    };
    const { getToken } = useContext(keycloakConf);

    const handleConfirm = async() => {
        
        const formData = items.map(item => {
            const newData = {
                documentoId: item.id,
                anexos: item.anexos || [],
                observaciones: item.observaciones || "",
                recomendaciones: item.recomendaciones || ""
            }
            return newData;
        })
        const token = getToken();
        const response = await UpdateEstatusAnexos(token, formData);
        console.log(response);
        

    }
    console.log(items);


    const isInternoRender = () => {
        return (<>
            es intenro
        </>)
    }

    const notIsInternoRender = () => {
        return (<>

            {renderTable()}
        </>);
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
                            <TableCell align="center">Observaciones</TableCell>
                            <TableCell align="center">Recomendaciones</TableCell>
                            <TableCell align="center">Anexos</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {items.map(item => (
                            <TableRow key={item.id}>
                                <TableCell align="center">{item.expediente}</TableCell>
                                <TableCell align="center">{item.tipoEntrada}</TableCell>
                                <TableCell align="center">{item.origen}</TableCell>
                                <TableCell align="center">{item.observaciones || "N/A"}</TableCell>
                                <TableCell align="center">{item.recomendaciones || "N/A"}</TableCell>
                                <TableCell align="center">{item.anexos?.map(anexo => anexo.nombre).join(", ") || "N/A"}</TableCell>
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