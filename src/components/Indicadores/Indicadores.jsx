import { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { fetchIndicadores } from '@/shared/services/DocumentoService';
import { Box, Paper, CircularProgress, Grid2, Stack } from '@mui/material';
import { styled } from '@mui/material/styles';

const Item = styled(Paper)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.palette.background.paper,
    ...theme.typography.body2,
    padding: theme.spacing(2),
    textAlign: 'center',
    borderRadius: '8px',
    boxShadow: 'none',
    fontWeight: 'bold',
    fontSize: '13px',
    border: '3px solid transparent',
    height: '80px',
    color: theme.palette.text.primary,
    transition: 'all 0.3s ease',
    "&:nth-of-type(1)": {
        borderColor: theme.palette.error.main,
    },
    "&:nth-of-type(2)": {
        borderColor: theme.palette.secondary.main,
    },
    "&:nth-of-type(3)": {
        borderColor: theme.palette.secondary.main,
    },
    "&:nth-of-type(4)": {
        borderColor: theme.palette.text.secondary,
    },
}));


const IndicadoresComponent = forwardRef(({ isRecepcion }, ref) => {
    const [indicadores, setIndicadores] = useState(null);

    const loadIndicadores = async () => {
        try {
            const data = await fetchIndicadores(isRecepcion);
            setIndicadores(data);
        } catch (error) {
            console.error('Error al cargar indicadores:', error);
        }
    };

    // Exponer la función loadIndicadores al componente padre
    useImperativeHandle(ref, () => ({ loadIndicadores }));

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { loadIndicadores(); }, []);

    if (!indicadores) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Grid2 container spacing={2} alignItems="center">
            <Grid2 size={{ xs: 12 }}>
                <Stack direction="row" spacing={2} justifyContent="center">
                    <Item>
                        <div>Pendientes de<br />RECEPCIÓN</div>
                        <div style={{ fontSize: '18px', color: "var(--color-error)" }}>{indicadores.indicador1}</div>
                    </Item>
                    <Item>
                        <div>Enviados<br />HOY</div>
                        <div style={{ fontSize: '18px', color: "var(--primary-gold)" }}>{indicadores.indicador2}</div>
                    </Item>
                    <Item>
                        <div>Enviados<br />AYER</div>
                        <div style={{ fontSize: '18px', color: "var(--primary-gold)" }}>{indicadores.indicador3}</div>
                    </Item>
                    <Item>
                        <div>Enviados<br />HACE 3 DÍAS</div>
                        <div style={{ fontSize: '18px', color: "var(--color-text-secondary)" }}>{indicadores.indicador4}</div>
                    </Item>
                </Stack>
            </Grid2>
        </Grid2>
    );
})



export default IndicadoresComponent;
