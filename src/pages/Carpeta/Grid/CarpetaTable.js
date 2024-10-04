import React from 'react';
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip
} from '@mui/material';
import PaginationGeneric from '../../../components/Pagination/PaginationGeneric';
import ApprovalIcon from '@mui/icons-material/Approval'; 
import PrintIcon from '@mui/icons-material/Print';
import { getCaratula, getSello } from '../../Demanda/DemandaService'; 
import { useToastAlert } from '../../../components/Alert/ToastAlertSave/ToastAlertSave';

const CarpetaTable = ({ 
    data,
    token,
    pageable,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage
}) => {
    const { showSnackbar } = useToastAlert();

    const handleDownloadSello = async (item) => {
        try {
            const sello = await getSello(token, item.id);
            let blob = new Blob([sello], { type: 'application/pdf' });
            let link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob)
            link.target = item.ruta
            link.click()
        } catch (error) {
            console.error('Error al generar el documento:', error);
            showSnackbar('¡Algo salió mal!', 'error');
        }
    }

    const handleDownloadCaratula = async (item) => {
        try {
            const sello = await getCaratula(token, item.id);
            let blob = new Blob([sello], { type: 'application/pdf' });
            let link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob)
            link.target = item.ruta
            link.click()
        } catch (error) {
            console.error('Error al generar el documento:', error);
            showSnackbar('¡Algo salió mal!', 'error');
        }
    }


    const sortedData = [...data].sort((a, b) => new Date(b.fechaRegistro) - new Date(a.fechaRegistro));

    return (
        <Box sx={{ width: '100%' }}>
            <Paper sx={{ width: '100%', mb: 2 }}>
                <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                    <Table sx={{ minWidth: 750 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell>Folio</TableCell>
                                <TableCell>No. Expediente</TableCell>
                                <TableCell>Estatus</TableCell>
                                <TableCell>Materia</TableCell>
                                <TableCell>Tipo Entrada</TableCell>
                                <TableCell>Fecha y hora</TableCell>
                                <TableCell align="left">Acciones rápidas</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sortedData.map((item, index) => (
                                <TableRow 
                                key={index}
                                hover
                                style={{ cursor: 'pointer' }}
                                >
                                    <TableCell>{item.folio}</TableCell>
                                    <TableCell>{item.expediente}</TableCell>
                                    <TableCell>{item.estatus}</TableCell>
                                    <TableCell>{item.materia}</TableCell>
                                    <TableCell>{item.tipoEntrada}</TableCell>
                                    <TableCell>{new Date(item.fechaRegistro).toLocaleString()}</TableCell>
                                    <TableCell align="left">
                                        <Tooltip title="Impresión de sello">
                                            <ApprovalIcon onClick={() => handleDownloadSello(item)} />
                                        </Tooltip>
                                        {(item.tipoEntrada === 'DEMANDA' || item.tipoEntrada === 'PROMOCION') && (
                                            <Tooltip title="Impresión de carátula">
                                                <PrintIcon onClick={() => handleDownloadCaratula(item)} />
                                            </Tooltip>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {sortedData.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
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
        </Box>
    );
};

export default CarpetaTable;
