import { buildDateRangeFromGridItem } from "shared/utils/gridDateFilterUtils";

function hasMeaningfulValue(value) {
  if (value == null) return false;
  if (Array.isArray(value)) {
    return value.some((item) => item != null && String(item).trim() !== "");
  }
  return String(value).trim() !== "";
}

function resolveFilterMapping(mapping, item) {
  if (!mapping) return null;

  if (typeof mapping === "function") {
    return mapping(item);
  }

  if (typeof mapping === "string") {
    return { [mapping]: item?.value };
  }

  if (mapping.type === "dateRange") {
    const rangeBuilder = mapping.rangeBuilder || buildDateRangeFromGridItem;
    return rangeBuilder(item);
  }

  if (mapping.param) {
    return { [mapping.param]: item?.value };
  }

  return null;
}

export function buildServerFiltersFromGrid(filterModel, mappingConfig = {}, options = {}) {
  const { fallbackKey = "q" } = options;
  const parsed = {};

  (filterModel?.items || []).forEach((item) => {
    console.log(item);

    const columnField = item?.columnField;
    if (!columnField || !hasMeaningfulValue(item?.value)) return;

    const mapping = mappingConfig[columnField];
    const resolved = resolveFilterMapping(mapping, item);

    if (resolved && typeof resolved === "object") {
      Object.entries(resolved).forEach(([key, value]) => {
        if (!hasMeaningfulValue(value)) return;
        parsed[key] = value;
      });
      return;
    }

    if (fallbackKey) {
      parsed[fallbackKey] = item.value;
    }
  });
  console.log(parsed);

  return parsed;
}
