import { Box, Button, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import PaginationGeneric from "../../../components/Pagination/PaginationGeneric";
import { Link, useNavigate } from 'react-router-dom';
import SalidaIcon from '@mui/icons-material/Upload';
import PrintIcon from '@mui/icons-material/Print';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import FindInPageIcon from '@mui/icons-material/FindInPage';
import ApprovalIcon from '@mui/icons-material/Approval';

//Modulos acciones rapidas
import Digitalizacion from '../AccionesRapidas/Digitalizacion/Digitalizacion'; 
import { useState } from "react";
import { getDocumento } from "../BandejaService";
import SweetAlertSave from "../../../components/Alert/SweetAlertSave/SweetAlertSave";



const BandejaTable = ({
    bandejas,
    token,
    setIsDigitalizacion,
    onEdit,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage
}

) => {
    //States para cambiar a acciones rapidas.
    const [selectedDigitalizacion, setSelectedDigitalizacion] = useState(null);
    
    const navigate = useNavigate();

    //Metodos para renderizar componentes de acciones rapidas:
    const handleRenderizacion = (documento) => {
        setSelectedDigitalizacion(documento); // Al hacer clic, actualiza el registro seleccionado
        setIsDigitalizacion(true);
    };

    //Metodo para descargar el documento 
    const handleDescargaDocumento = async (item) => {
       
        try{
            const documento = await getDocumento(token, item.id);
            console.log(documento)
            let blob = new Blob([documento], { type: 'application/pdf' });
            let link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob)
            link.target = item.ruta
            link.click()
        } catch (error) {
            console.error('Error al agregar el documento:', error);
            SweetAlertSave.showError();
          }
       
    }
    
    
    return (
        <Box sx={{ width: '100%' }}>
                {!selectedDigitalizacion ?  (
            <Paper sx={{ width: '100%', mb: 2 }}>
                <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                    <Table sx={{ minWidth: 750 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Folio</TableCell>
                                <TableCell>No. Expediente</TableCell>
                                <TableCell>Materia</TableCell>
                                <TableCell>Tipo de entrada</TableCell>
                                <TableCell>Fecha y hora</TableCell>
                                <TableCell align="left">Acciones rápidas</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {bandejas.map((item) => (
                                <TableRow
                                    key={item.id}
                                    hover
                                    style={{ cursor: 'pointer' }}>
                                    <TableCell>{item.folio}</TableCell>
                                    <TableCell>{item.expediente}</TableCell>
                                    <TableCell>{item.materia}</TableCell>
                                    <TableCell>{item.tipoEntrada}</TableCell>
                                    <TableCell> {new Date(item.fechaRegistro).toLocaleString()} </TableCell>
                                    <TableCell>
                                        <PictureAsPdfIcon  onClick={() =>   handleRenderizacion(item) }  />
                                        <FindInPageIcon  onClick={ () => handleDescargaDocumento(item) } />
                                        <ApprovalIcon/>
                                        <PrintIcon />
                                        <SalidaIcon />
                                    </TableCell>

                                </TableRow>
                            ))}
                            {bandejas.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        No hay registros disponibles.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <PaginationGeneric
                    pageable={pageable}
                    page={page}
                    setPage={setPage}
                    rowsPerPage={rowsPerPage}
                    setRowsPerPage={setRowsPerPage}
                />
            </Paper>
                ): (
                    // Si da clic en el botón digitalizacion, renderiza el componente Digitalizacion
                    <Digitalizacion registro={selectedDigitalizacion} token={token} onClose={() => {
                        setSelectedDigitalizacion(null);
                        setIsDigitalizacion(false); 
                    }}  />
                )}
        </Box>
    )
};

export default BandejaTable;