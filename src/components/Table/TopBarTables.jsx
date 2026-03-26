import { IconButton, InputAdornment, Stack, styled, Tooltip, Typography, Box } from "@mui/material";
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import SearchInput from "../Search/SearchInput";
import PropTypes from "prop-types";

const StyledButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: 'white',
  borderRadius: '50%',
  '&:hover': {
    backgroundColor: theme.palette.mode === 'light' ? theme.palette.secondary.main : theme.palette.primary.dark,
  },
}));

/**
 * props:
 * - title: string
 * - onRefresh: function
 * - q, setQ: estado de la búsqueda
 * - actions: [
 *     {
 *       key?: string,            // opcional, si no se pasa usamos el índice
 *       icon?: ReactNode,        // ícono a mostrar (si no usas render)
 *       label?: string,          // tooltip + aria-label
 *       onClick?: function,      // handler
 *       disabled?: bool,         // opcional
 *       sx?: object,             // estilos opcionales
 *       render?: () => ReactNode // si lo pasas, ignora icon/onClick y renderiza lo que tú quieras
 *     }
 *   ]
 */
const TopBar = ({ title, onRefresh, q, setQ, actions = [] }) => {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      alignItems={{ xs: "stretch", sm: "center" }}
      justifyContent="space-between"
      sx={{ mb: 1, gap: 1 }}
    >

      {/* Lado izquierdo: Título + botones */}
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        flexWrap="wrap"
        sx={{ rowGap: 1 }}
      >
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{ whiteSpace: "nowrap" }}
        >
          {title}
        </Typography>

        {/* Botón fijo de recargar */}
        <Tooltip title="Recargar">
          <StyledButton onClick={onRefresh} aria-label="Recargar">
            <RefreshIcon />
          </StyledButton>
        </Tooltip>

        {/* Contenedor flexible para N acciones adicionales */}
        {actions.length > 0 && (
          <Box display="flex" alignItems="center" sx={{ ml: 1, gap: 1 }}>
            {actions.map((action, idx) => {
              const {
                key,
                render,
                icon,
                label = 'Acción',
                onClick,
                disabled,
                sx
              } = action || {};
              // Si te pasan un render, úsalo tal cual
              if (typeof render === 'function') {
                return <Box key={key ?? idx}>{render()}</Box>;
              }
            
              return (
                <Tooltip key={key ?? idx} title={label}>
                  <StyledButton
                    onClick={onClick}
                    aria-label={label}
                    disabled={disabled}
                    sx={sx}
                  >
                    {icon}
                  </StyledButton>
                </Tooltip>
              );
            })}
          </Box>
        )}
      </Stack>

      {/* Lado derecho: búsqueda */}
      <SearchInput
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar..."
        ariaLabel="Campo de búsqueda"
        tooltipTitle="Escriba para buscar"
        sx={{ width: { xs: "100%", sm: 200, md: 240 } }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        onKeyDown={(e) => e.key === 'Enter' && setQ(e.target.value)}
      />
    </Stack>
  );
};

TopBar.propTypes = {
  title: PropTypes.string.isRequired,
  onRefresh: PropTypes.func.isRequired,
  q: PropTypes.string.isRequired,
  setQ: PropTypes.func.isRequired,
  actions: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string,
    icon: PropTypes.node,
    label: PropTypes.string,
    onClick: PropTypes.func,
    disabled: PropTypes.bool,
    sx: PropTypes.object,
    render: PropTypes.func,
  })),
};

export default TopBar;
