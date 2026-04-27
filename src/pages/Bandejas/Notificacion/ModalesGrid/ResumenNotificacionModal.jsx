import { useState, useEffect } from 'react';
import { Typography } from "@mui/material";
import { getDetalleNotificacion } from "@/shared/services/NotificacionService";
import FormModal from '@/components/Modal/FormModal';

const ResumenNotificacionModal = ({ isModalOpen, setModalOpen, expedienteData, formatDate }) => {
  const [loading, setLoading] = useState(false);
  const [detalle, setDetalle] = useState({ parte: "", nombre: "", domicilio: "" });

  useEffect(() => {
    loadDetalleNotificacion();
  }, []);

  const loadDetalleNotificacion = async () => {
    try {
      setLoading(true);
      const data = await getDetalleNotificacion(expedienteData.id);
      setDetalle((prev) => ({ ...prev, ...data }));
    } catch (error) {
      console.error('Error obtener detalle notificacion', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormModal
      open={isModalOpen}
      onClose={() => setModalOpen(false)}
      title={`Expediente: ${expedienteData.expediente || 'N/A'}`}
      maxWidth="720px"
      loading={loading}
    >
      {loading ? (
        <Typography>Cargando...</Typography>
      ) : (
        <>
          <Typography sx={{ pl: 2 }}>
            Concepto: <strong>{Array.isArray(expedienteData.concepto) && expedienteData.concepto.length > 0 ? expedienteData.concepto : 'N/A'}</strong>
          </Typography>
          <Typography sx={{ pl: 2 }}>
            Fecha de publicación: <strong>{expedienteData.documentoDetalleRecord?.fechaPublicacion ? formatDate(expedienteData.documentoDetalleRecord.fechaPublicacion) : '-'}</strong>
          </Typography>
          <Typography sx={{ pl: 2 }}>
            Fecha de resolución: <strong>{expedienteData.documentoDetalleRecord?.fechaResolucion ? formatDate(expedienteData.documentoDetalleRecord.fechaResolucion) : '-'}</strong>
          </Typography>
          <Typography sx={{ pl: 2 }}>
            Parte: <strong>{detalle.parte || '-'}</strong>
          </Typography>
          <Typography sx={{ pl: 2 }}>
            Nombre: <strong>{detalle.nombre || '-'}</strong>
          </Typography>
          <Typography sx={{ pl: 2 }}>
            Domicilio: <strong>{detalle.domicilio || '-'}</strong>
          </Typography>
        </>
      )}
    </FormModal>
  );
};

export default ResumenNotificacionModal;
