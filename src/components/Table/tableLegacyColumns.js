export function getBaseMovimientosColumns() {
  return [
    { field: "folio", headerName: "Folio", minWidth: 90, flex: 0.6, filterable: true },
    { field: "expediente", headerName: "Expediente", filterable: true, minWidth: 150, flex: 1 },
    { field: "materia", headerName: "Materia", filterable: true, minWidth: 140, flex: 1 },
    { field: "tipoEntrada", headerName: "Tipo de entrada", filterable: true, minWidth: 160, flex: 1 },
    { field: "organoJurisdiccional", headerName: "Organo jurisdiccional", filterable: true, minWidth: 220, flex: 1.4 },
    {
      field: "fechaRegistro",
      headerName: "Fecha y hora",
      filterable: true,
      minWidth: 170,
      flex: 1,
      renderCell: (params) => <>{new Date(params.row.fechaRegistro).toLocaleString()}</>,
    },
  ];
}
