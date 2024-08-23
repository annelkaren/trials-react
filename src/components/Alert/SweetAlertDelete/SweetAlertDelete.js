import Swal from "sweetalert2";
import "../custom-swal.css"; 

const SweetAlert = {
  confirmDeletion: async (message) => {
    const result = await Swal.fire({
      title: `¿Estás seguro de eliminar el registro de ${message}?`,
      text: "El registro seleccionado será permanentemente eliminado del sistema!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "No, cancelar",
      customClass: {
        confirmButton: "custom-swal-button mui-button mui-button--success", // Clase personalizada
        cancelButton: "custom-swal-button mui-button mui-button--error",   // Clase personalizada
      },
      buttonsStyling: false, 
    });

    return result.isConfirmed;
  },

  showSuccess: (message) => {
    Swal.fire({
      title: "¡Éxito!",
      text: `El registro de ${message} fue eliminado con éxito`,
      icon: "success",
      confirmButtonText: "Aceptar",
      customClass: {
        confirmButton: "custom-swal-button mui-button mui-button--success", // Clase personalizada
      },
      buttonsStyling: false,
    });
  },

  showError: (message) => {
    Swal.fire({
      title: "Error",
      text: `El registro de ${message} no fue eliminado`,
      icon: "error",
      confirmButtonText: "Aceptar",
      customClass: {
        confirmButton: "custom-swal-button mui-button mui-button--error", // Clase personalizada
      },
      buttonsStyling: false,
    });
  }
};

export default SweetAlert;
