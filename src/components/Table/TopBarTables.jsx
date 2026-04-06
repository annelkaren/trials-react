import { Box, IconButton, InputAdornment, Stack, styled, Tooltip, Typography } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import PropTypes from "prop-types";
import SearchInput from "../Search/SearchInput";

const StyledButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: "white",
  borderRadius: "50%",
  "&:hover": {
    backgroundColor: theme.palette.mode === "light" ? theme.palette.secondary.main : theme.palette.primary.dark,
  },
}));

const TopBar = ({ title, onRefresh, q, setQ, actions = [] }) => {
  const showSearch = typeof setQ === "function" && q !== undefined && q !== null;
  const showRefresh = typeof onRefresh === "function";

  return (
    <Stack sx={{ mb: 1, gap: 1 }}>
      {/* FILA 1: TÍTULO */}
      <Typography
        variant="h6"
        fontWeight={700}
        sx={{ whiteSpace: "nowrap" }}
      >
        {title}
      </Typography>

      {/* FILA 2: ACCIONES (IZQ) + SEARCH (DER) */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "stretch", sm: "center" }}
        justifyContent="space-between"
        sx={{ gap: 1 }}
      >
        {/* IZQUIERDA: ACCIONES */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          flexWrap="wrap"
          sx={{ rowGap: 1 }}
        >
          {showRefresh && (
            <Tooltip title="Recargar" >
              <StyledButton onClick={onRefresh} aria-label="Recargar">
                <RefreshIcon />
              </StyledButton>
            </Tooltip>
          )}

          {actions.length > 0 && (
            <Box display="flex" alignItems="center" sx={{ gap: 1 }}>
              {actions.map((action, idx) => {
                const {
                  key,
                  render,
                  icon,
                  label = "Acción",
                  onClick,
                  disabled,
                  sx,
                } = action || {};

                if (typeof render === "function") {
                  return <Box key={key ?? idx}>{render()}</Box>;
                }

                const isDisabled =
                  Boolean(disabled) || typeof onClick !== "function";

                return (
                  <Tooltip key={key ?? idx} title={label}>
                    <span>
                      <StyledButton
                        onClick={onClick}
                        aria-label={label}
                        disabled={isDisabled}
                        sx={sx}
                      >
                        {icon}
                      </StyledButton>
                    </span>
                  </Tooltip>
                );
              })}
            </Box>
          )}
        </Stack>

        {/* DERECHA: SEARCH */}
        {showSearch && (
          <Box
            sx={{
              width: {
                xs: "100%",  // móvil: ocupa toda la fila
                sm: "auto",  // desktop: tamaño natural
              },
            }}
          >
            <SearchInput
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar..."
              ariaLabel="Campo de búsqueda"
              tooltipTitle="Escriba para buscar"
              sx={{
                width: {
                  xs: "100%",
                  sm: 200,
                  md: 240,
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              onKeyDown={(e) =>
                e.key === "Enter" && setQ(e.target.value)
              }
            />
          </Box>
        )}
      </Stack>
    </Stack>
  );
};

TopBar.propTypes = {
  title: PropTypes.string.isRequired,
  onRefresh: PropTypes.func,
  q: PropTypes.string,
  setQ: PropTypes.func,
  actions: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string,
      icon: PropTypes.node,
      label: PropTypes.string,
      onClick: PropTypes.func,
      disabled: PropTypes.bool,
      sx: PropTypes.object,
      render: PropTypes.func,
    })
  ),
};

export default TopBar;
