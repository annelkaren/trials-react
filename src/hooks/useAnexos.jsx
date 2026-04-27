import { useState, useRef } from "react";

/**
 * Hook reutilizable para manejo de anexos en formularios.
 *
 * Acepta `anexos` y `setAnexos` externos (estado local o props), por lo que
 * puede usarse en componentes que manejan su propio estado o en componentes
 * que reciben el estado desde el padre.
 *
 * @param {string[]} anexos - Lista actual de anexos
 * @param {Function} setAnexos - Setter para actualizar la lista de anexos
 * @param {number} minCharacters - Mínimo de caracteres por anexo (default: 3)
 */
export const useAnexos = (anexos, setAnexos, minCharacters = 3) => {
  const [anexosErrors, setAnexosErrors] = useState([]);
  const [previewAnexos, setPreviewAnexos] = useState([]);
  const anexoRefs = useRef([]);

  const handleAnexoChange = (index, value) => {
    const next = [...anexos];
    next[index] = value;
    setAnexos(next);

    // Preview en tiempo real: divide por comas y actualiza la lista
    const list = (next[0] || "")
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    setPreviewAnexos(list);

    const nextErrors = [...anexosErrors];
    nextErrors[index] =
      value.length >= minCharacters
        ? ""
        : `El anexo ${index + 1} debe tener al menos ${minCharacters} caracteres.`;
    setAnexosErrors(nextErrors);
  };

  // Solo permite un anexo a la vez (el campo es texto separado por comas)
  const handleAddAnexo = () => {
    if (anexos.length > 0) return;
    setAnexos([...anexos, ""]);
    setTimeout(() => {
      const ref = anexoRefs.current[anexos.length];
      if (ref) ref.focus();
    }, 0);
  };

  const handleRemoveAnexo = (index) => {
    setAnexos(anexos.filter((_, i) => i !== index));
    setAnexosErrors((prev) => prev.filter((_, i) => i !== index));
    setPreviewAnexos([]);
  };

  // Mantiene por compatibilidad con usos anteriores; la preview ya se actualiza en handleAnexoChange
  const handlePreviewAnexos = () => {
    const list = (anexos[0] || "")
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    setPreviewAnexos(list);
  };

  /**
   * Valida que todos los anexos tengan el mínimo de caracteres.
   * Muestra snackbar de error si alguno falla.
   * @returns {boolean} true si todos son válidos, false si hay errores
   */
  const validateAnexos = (showSnackbar) => {
    const errored = anexos
      .map((a, i) => (a.length < minCharacters ? i + 1 : null))
      .filter(Boolean);

    setAnexosErrors(
      anexos.map((a) =>
        a.length < minCharacters ? `Mínimo ${minCharacters} caracteres.` : ""
      )
    );

    if (errored.length > 0) {
      const msg =
        errored.length === 1
          ? `El anexo ${errored[0]} debe tener al menos ${minCharacters} caracteres.`
          : `Los anexos ${errored.join(", ")} deben tener al menos ${minCharacters} caracteres.`;
      showSnackbar(msg, "error");
      return false;
    }
    return true;
  };

  return {
    anexosErrors,
    setAnexosErrors,
    previewAnexos,
    setPreviewAnexos,
    anexoRefs,
    handleAnexoChange,
    handleAddAnexo,
    handleRemoveAnexo,
    handlePreviewAnexos,
    validateAnexos,
  };
};
