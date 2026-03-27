function clamp(n, min, max) {
  return Math.min(Math.max(n, min), max);
}

function resolveAddSpec(spec, colsRef) {
  const columns = spec?.columns ?? (spec?.column ? [spec.column] : []);
  if (!columns?.length) return null;

  let index;
  if (typeof spec?.at === "number") {
    index = spec.at;
  } else if (spec?.anchorField) {
    const anchorIdx = colsRef.findIndex((column) => column.field === spec.anchorField);
    if (anchorIdx === -1) {
      index = colsRef.length;
    } else {
      index = spec.position === "before" ? anchorIdx : anchorIdx + 1;
    }
  } else {
    index = colsRef.length;
  }

  return { index, columns };
}

export function buildLegacyBaseColumns({ useLegacyBaseColumns = true, baseColumnsOptions = {}, addColumns = [] }) {
  if (!useLegacyBaseColumns) return [];

  const baseColumns = [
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

  const withOverrides = baseColumns.map((column) => {
    const override = baseColumnsOptions[column.field];
    return override ? { ...column, ...override } : column;
  });

  if (!Array.isArray(addColumns) || addColumns.length === 0) {
    return withOverrides;
  }

  const withInsertions = [...withOverrides];
  const specs = addColumns
    .map((spec) => resolveAddSpec(spec, withInsertions))
    .filter(Boolean)
    .sort((a, b) => a.index - b.index);

  let offset = 0;
  specs.forEach((spec) => {
    const index = clamp(spec.index + offset, 0, withInsertions.length);
    withInsertions.splice(index, 0, ...spec.columns);
    offset += spec.columns.length;
  });

  return withInsertions;
}
