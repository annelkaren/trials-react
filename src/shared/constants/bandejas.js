// Tamaños de página disponibles en las bandejas.
export const PAGE_SIZE_DEFAULT = 25;
export const PAGE_SIZE_OPTIONS = [5, 10, 25];

// Estatus de audiencia
export const ESTATUS_AUDIENCIA = {
  PROGRAMADA: "PROGRAMADA",
  DIFERIDA: "DIFERIDA",
  CANCELADA: "CANCELADA",
  CELEBRADA: "CELEBRADA",
};

// Estatus de envío OCP
export const ESTATUS_ENVIO = {
  ENVIADO: "ENVIADO",
  RECIBIDO: "RECIBIDO",
  ENVIADO_DESTINO: "ENVIADO_DESTINO",
  RECIBIDO_DESTINO: "RECIBIDO_DESTINO",
  DIGITALIZADO: "Digitalizado",
  RECIBIDO_DESTINO_LABEL: "Recibido en el destino",
};

// Estatus de expediente/bandeja
export const ESTATUS_EXPEDIENTE = {
  ASIGNADO: "ASIGNADO",
  DEVUELTO: "DEVUELTO",
  TURNADO: "Turnado",
  PENDIENTE_DE_ASIGNAR: "PENDIENTE_DE_ASIGNAR",
  ESTRADO: "ESTRADO",
};

// Tipos de documento en la vista de Documentos
export const TIPO_DOCUMENTO = {
  ALL: "ALL",
  PROMO: "PROMO",
  AMPARO: "AMPARO",
  TODAS_PIEZAS: "TODAS PIEZAS",
  OFICIO: "OFICIO",
  DEMANDA: "DEMANDA",
  ACUERDO: "ACUERDO",
  SENTENCIA: "SENTENCIA",
  EXHORTO: "EXHORTO",
};
