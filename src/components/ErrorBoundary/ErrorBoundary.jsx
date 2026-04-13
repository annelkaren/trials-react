import { Component } from "react";
import { Box, Button, Typography } from "@mui/material";

/**
 * ErrorBoundary — atrapa errores de render en el subárbol de componentes hijo.
 *
 * Uso:
 *   <ErrorBoundary>
 *     <ComponenteComplejo />
 *   </ErrorBoundary>
 *
 * Prop opcional `fallback`: nodo React personalizado de reemplazo.
 * Si no se pasa, muestra el mensaje de error estándar con botón para recargar.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary] Error capturado:", error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 200,
            p: 4,
            gap: 2,
          }}
        >
          <Typography variant="h6" color="error" fontWeight="bold">
            Ocurrió un error inesperado
          </Typography>
          <Typography variant="body2" color="textSecondary" align="center">
            No se pudo cargar esta sección. Puedes intentar recargar o regresar al menú principal.
          </Typography>
          <Button variant="outlined" color="primary" onClick={this.handleReset}>
            Intentar de nuevo
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}
