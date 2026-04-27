// Asigna columnas a eventos solapados para que no se encimen visualmente
export function calculateEventColumns(events) {
  if (!events || !events.length) return [];

  const sorted = [...events].sort(
    (a, b) => new Date(a.start) - new Date(b.start)
  );

  const columnEnds = []; // tiempo de fin del último evento por columna

  const withCols = sorted.map((event) => {
    const startTime = new Date(event.start).getTime();
    let col = columnEnds.findIndex((endTime) => endTime <= startTime);
    if (col === -1) col = columnEnds.length;
    columnEnds[col] = new Date(event.end).getTime();
    return { ...event, _col: col };
  });

  const totalCols = columnEnds.length || 1;
  return withCols.map((e) => ({ ...e, _totalCols: totalCols }));
}
