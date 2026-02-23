const normalizeText = (value = "") =>
  value
    .toString()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const normalizeMateria = (materia = "") => {
  const key = normalizeText(materia);
  if (key === "justicia para adolescentes") {
    return "justicia para adolescentes";
  }
  return key;
};

export const isOralSystem = (tipoSistema = "") => normalizeText(tipoSistema) === "oral";

export const resolveFormKind = ({ materia, tipoSistema }) => {
  const materiaKey = normalizeMateria(materia);
  if (materiaKey === "penal" || materiaKey === "justicia para adolescentes") {
    return "penal";
  }
  if (materiaKey === "familiar" && isOralSystem(tipoSistema)) {
    return "familiar";
  }
  return "general";
};

export const resolveGeneralDemandType = ({ materia }) => {
  const materiaKey = normalizeMateria(materia);
  if (materiaKey === "civil" || materiaKey === "mercantil" || materiaKey === "familiar") {
    return "other";
  }
  if (materiaKey === "justicia para adolescentes") {
    return "penal";
  }
  return materiaKey || "";
};
