import React, { useEffect, useState, useContext } from 'react';
import { fetchIndicadores } from '../../shared/services/DocumentoService';
import keycloakConf from '../../api/keycloakConf';
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, CircularProgress } from '@mui/material';
import { styled } from '@mui/material/styles';

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': { backgroundColor: theme.palette.action.hover },
}));

const IndicadoresComponent = ({ isRecepcion }) => {
    const [indicadores, setIndicadores] = useState(null);
    const { getToken } = useContext(keycloakConf);

    const loadIndicadores = async () => {
        try {
            const token = getToken(); 
            const data = await fetchIndicadores(token, isRecepcion);
            setIndicadores(data);
        } catch (error) {
            console.error('Error al cargar indicadores:', error);
        }
    };

    useEffect(() => {
        loadIndicadores();
    }, []);

    if (!indicadores) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%', mb: 2 }}>
            <Paper sx={{ width: '100%' }}>
                <TableContainer sx={{ maxHeight: 600, overflowY: 'auto' }}>
                    <Table stickyHeader size="small" sx={{ minWidth: 750 }}>
                        <TableHead>
                            <StyledTableRow>
                                <TableCell align="center" className='table-header'>{isRecepcion ? 'Pendientes de recepción:' : 'Expedientes asignados:'}</TableCell>
                                <TableCell align="center" className='table-header'>{isRecepcion ? 'Enviados hoy:' : 'Termino rebasado:'}</TableCell>
                                <TableCell align="center" className='table-header'>{isRecepcion ? 'Enviados ayer:' : 'Termino en 24 horas:'}</TableCell>
                                <TableCell align="center" className='table-header'>{isRecepcion ? 'Enviados hace más de 3 días:' : 'Termino en 3 días:'}</TableCell>
                            </StyledTableRow>
                        </TableHead>
                        <TableBody>
                            <StyledTableRow>
                                <TableCell align="center" sx={{ fontSize: '1.3rem' }}>{indicadores.indicador1}</TableCell>
                                <TableCell align="center" sx={{ color: 'blue', fontSize: '1.3rem' }}>{indicadores.indicador2}</TableCell>
                                <TableCell align="center" sx={{ color: 'blue', fontSize: '1.3rem' }}>{indicadores.indicador3}</TableCell>
                                <TableCell align="center" sx={{ color: 'blue', fontSize: '1.3rem' }}>{indicadores.indicador4}</TableCell>
                            </StyledTableRow>
                            {Object.keys(indicadores).length === 0 && (
                                <StyledTableRow>
                                    <TableCell colSpan={4} align="center">
                                        No hay registros disponibles.
                                    </TableCell>
                                </StyledTableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

export default IndicadoresComponent;
