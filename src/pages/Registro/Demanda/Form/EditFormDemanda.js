import React, { useEffect, useState } from "react";
import FormDemanda from "./FormDemanda";
import { useLocation } from "react-router-dom";
import { getDemandaById, updateAnexos } from "../../../../shared/services/DemandaService";

import FormDemandaFamiliar from "./FormFamiliar/FormDemandaFamiliar";
import { getSello } from "../../../../shared/services/DemandaService";
import { useSnackbar } from "../../../../hooks/SnackbarProvider/SnackbarProvider";

export default function EditFormDemanda() {
  const location = useLocation();
  const { state } = location;
  const { documentoId } = state || {};

  const [demandaData, setDemandaData] = useState(null);
  const { showSnackbar } = useSnackbar();
  const isEditable = location.pathname === "/api/workflow/demanda/add";

  useEffect(() => {
    
    const fetchDemanda = async () => {
      
      if (documentoId) {
        try {
          const data = await getDemandaById(documentoId); 
          setDemandaData(data);
        } catch (error) {
          console.error("Error al obtener la demanda:", error);
        }
      }
    };
    if (!demandaData && documentoId) {
      fetchDemanda();
    }
  }, [documentoId, demandaData]);

  const handleEditDemanda = async (anexos, razonEdicion) => {
  
    if (documentoId) {
      try {
        await updateAnexos(documentoId, anexos, razonEdicion);
        const sello = await getSello(documentoId);
        const blob = new Blob([sello], { type: "application/pdf" });
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.target = "sello.pdf";
        link.click();
        showSnackbar('Registro actualizado con éxito', 'success');

      } catch (error) {
        showSnackbar('¡Algo salió mal!', 'error');
      }
    }
  };

  if (!demandaData) {
    return <div>Cargando...</div>; 
  }


  return demandaData.tipoJuicio.includes("Familiar Oralidad") ? (
    <FormDemandaFamiliar data={demandaData} handleEditDemanda={ handleEditDemanda } />
  ) : (
    <FormDemanda
      isEditable={!isEditable}
      handleEditDemanda={handleEditDemanda}
      demandaData={demandaData}
    />
  );
}
