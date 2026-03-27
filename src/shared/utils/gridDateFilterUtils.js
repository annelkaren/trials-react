import { dateBetweenOperator } from "components/Table/filtersCustom/operators/dateBetweenOperator";
import { dateIsSameDayOperator } from "components/Table/filtersCustom/operators/dateIsSameDayOperator";

export const DEFAULT_DATE_FILTER_OPERATORS = [dateBetweenOperator, dateIsSameDayOperator];

function hasValue(value) {
  if (value == null) return false;
  if (Array.isArray(value)) return value.some((item) => item != null && String(item).trim() !== "");
  return String(value).trim() !== "";
}

export function buildDateRangeFromGridItem(item) {
  const value = item?.value;
  const operatorValue = item?.operatorValue;

  if (!hasValue(value)) return {};

  if (operatorValue === "between") {
    const from = Array.isArray(value) ? value[0] : null;
    const to = Array.isArray(value) ? value[1] : null;
    return {
      fechaFrom: from || "",
      fechaTo: to || "",
    };
  }

  return {
    fechaFrom: Array.isArray(value) ? value[0] || "" : value,
    fechaTo: "",
  };
}
