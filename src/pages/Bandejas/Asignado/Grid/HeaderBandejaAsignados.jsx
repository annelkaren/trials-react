import React, { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { Box, CircularProgress, Stack, Paper } from "@mui/material";
import { fetchIndicadores } from '../../../../shared/services/DocumentoService';
import { styled } from '@mui/material/styles';
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";

// Estilo personalizado para los indicadores
const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  ...theme.typography.body2,
  padding: theme.spacing(2),
  textAlign: 'center',
  borderRadius: '8px',
  boxShadow: theme.palette.mode === 'light' ? '0px 2px 4px rgba(0, 0, 0, 0.1)' : 'none',
  fontWeight: 'bold',
  fontSize: '14px',
  border: '2px solid transparent',
  color: theme.palette.mode === 'light' ? '#3E4068' : '#fff',
  "&:nth-of-type(n)": {
    borderColor: '#CDA052',
  },
}));

const HeaderBandejaAsignados = forwardRef((_, ref) => {
  const [indicadores, setIndicadores] = useState(null);
  const { showSnackbar } = useSnackbar();

  const loadIndicadores = async () => {
    try {
      const data = await fetchIndicadores(false);
      setIndicadores(data);
    } catch (error) {
      setIndicadores({});
      showSnackbar("Ha ocurrido un error al procesar los indicadores.", "error");
      console.error('Error al cargar indicadores:', error);
    }

  };

  // Exponer la función loadIndicadores al componente padre
  useImperativeHandle(ref, () => ({
    loadIndicadores
  }));

  useEffect(() => {
    loadIndicadores();

  }, []);

  if (!indicadores) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '30%' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
      <Stack
        direction="row"
        spacing={2}
        flexWrap="wrap"
        useFlexGap
        justifyContent="center"
        alignItems="center"
      >
        <Item sx={{ minWidth: 120 }}>
          <div>Expedientes<br />asignados</div>
          <div style={{ fontSize: '24px' }}>{indicadores.indicador1}</div>
        </Item>
        <Item sx={{ minWidth: 120 }}>
          <div>Término<br /><strong>rebasado</strong></div>
          <div style={{ fontSize: '24px' }}>{indicadores.indicador2}</div>
        </Item>
        <Item sx={{ minWidth: 120 }}>
          <div>Término<br /><strong>24 hrs</strong></div>
          <div style={{ fontSize: '24px' }}>{indicadores.indicador3}</div>
        </Item>
        <Item sx={{ minWidth: 120 }}>
          <div>Término<br /><strong>3 días</strong></div>
          <div style={{ fontSize: '24px' }}>{indicadores.indicador4}</div>
        </Item>
      </Stack>
    </Box>
  );
});

export default HeaderBandejaAsignados;
