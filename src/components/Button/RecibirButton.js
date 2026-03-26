import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import { Tooltip } from '@mui/material';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';

const StyledButton = styled(IconButton)(({ theme }) => ({
    backgroundColor: '#3E4068', // Color de fondo del botón
    color: 'white', // Color del ícono
    borderRadius: '50%', // Hace que sea circular
    '&:hover': {
        backgroundColor: '#a6a6a6', // Color al pasar el mouse
    },
}));

const ButtonRecibir = ({ onClick, ariaLabel, isDisabled = false }) => {
    return (
        <Tooltip title="Recibir">
            <StyledButton aria-label={ariaLabel} onClick={onClick} disabled={isDisabled}>
                <ArrowDownwardIcon />
            </StyledButton>
        </Tooltip>
    );
};

export default ButtonRecibir;
