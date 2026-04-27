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
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary] Error capturado:", error, info.componentStack);
    this.setState({ errorInfo: info });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const isDev = import.meta.env.DEV;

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
          {isDev && this.state.error && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                bgcolor: "#fff3f3",
                border: "1px solid #f5c2c2",
                borderRadius: 1,
                width: "100%",
                maxWidth: 700,
                overflow: "auto",
              }}
            >
              <Typography variant="caption" color="error" component="pre" sx={{ whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
                {this.state.error.toString()}
              </Typography>
              {this.state.errorInfo?.componentStack && (
                <Typography variant="caption" color="textSecondary" component="pre" sx={{ whiteSpace: "pre-wrap", fontFamily: "monospace", mt: 1 }}>
                  {this.state.errorInfo.componentStack}
                </Typography>
              )}
            </Box>
          )}
          <Button variant="outlined" color="primary" onClick={this.handleReset}>
            Intentar de nuevo
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}
