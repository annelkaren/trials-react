import { useState } from "react";
import { fetchCarpetaActorDemandado } from "@/shared/services/CarpetaService";

/**
 * Hook reutilizable para buscar y validar carpetas (expedientes) por número.
 *
 * Centraliza la lógica de consulta, manejo de errores y mensajes de snackbar
 * que estaba duplicada en múltiples formularios del sistema.
 *
 * @param {Function} showSnackbar - Función del hook useSnackbar para mostrar notificaciones
 */
export const useCarpetaSearch = (showSnackbar) => {
  const [carpeta, setCarpeta] = useState(null);
  const [buscando, setBuscando] = useState(false);

  /**
   * Busca una carpeta por expediente, año y juzgado.
   *
   * @param {{ numExpediente: string, year: string, idJuzgado: number }} params
   * @param {{ silent?: boolean }} options - silent: no muestra snackbar de éxito
   * @returns La carpeta encontrada, o null si no existe
   */
  const buscarCarpeta = async ({ numExpediente, year, idJuzgado }, options = {}) => {
    const { silent = false } = options;
    setBuscando(true);
    try {
      const response = await fetchCarpetaActorDemandado({ numExpediente, year, idJuzgado });
      setCarpeta(response);
      if (!silent) {
        showSnackbar("Expediente encontrado", "success", "Validación exitosa");
      }
      return response;
    } catch {
      setCarpeta(null);
      showSnackbar("Expediente inexistente.", "error", "Error en la validación");
      return null;
    } finally {
      setBuscando(false);
    }
  };

  const resetCarpeta = () => setCarpeta(null);

  return { carpeta, setCarpeta, buscarCarpeta, buscando, resetCarpeta };
};
