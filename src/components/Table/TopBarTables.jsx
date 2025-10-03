import { IconButton, InputAdornment, Stack, styled,  Tooltip, Typography } from "@mui/material";
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import SearchInput from "../Search/SearchInput";

const StyledButton = styled(IconButton)(({ theme }) => ({
    backgroundColor: '#8c92bc', // Color de fondo del botón
    color: 'white', // Color del ícono
    borderRadius: '50%', // Hace que sea circular
    '&:hover': {
        backgroundColor: '#afb3d0', // Color al pasar el mouse
    },
}));

const TopBar = ({ title, onRefresh, q, setQ }) => {
    return (
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="h6" fontWeight={700}>📂 {title}</Typography>
                <Tooltip title="Recargar">
                    <StyledButton onClick={onRefresh}>
                        <RefreshIcon />
                    </StyledButton>
                </Tooltip>
            </Stack>

            <SearchInput
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar..."
                ariaLabel="Campo de búsqueda para bandeja de entrada"
                tooltipTitle="Escriba para buscar"
                sx={{ width: 120 }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    ),
                }}
                onKeyDown={ (e) => e.key === 'Enter' && setQ(e.target.value) }
            />
        </Stack>
    );
}

export default TopBar;