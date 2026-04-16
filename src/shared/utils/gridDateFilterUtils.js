import { dateBetweenOperator } from "@/components/Table/filtersCustom/operators/dateBetweenOperator";
import { dateIsSameDayOperator } from "@/components/Table/filtersCustom/operators/dateIsSameDayOperator";

export const DEFAULT_DATE_FILTER_OPERATORS = [dateBetweenOperator, dateIsSameDayOperator];

function hasValue(value) {
  if (value == null) return false;
  if (Array.isArray(value)) return value.some((item) => item != null && String(item).trim() !== "");
  return String(value).trim() !== "";
}

function defaultSerialize(value) {
  return value || "";
}

function normalizeDateString(value) {
  if (value == null) return "";

  const trimmed = String(value).trim();
  if (!trimmed) return "";

  return trimmed.includes("T") ? trimmed.split("T")[0] : trimmed;
}

function toDateTimeBoundary(value, boundary) {
  const datePart = normalizeDateString(value);
  if (!datePart) return "";

  return boundary === "end"
    ? `${datePart}T23:59:59.999`
    : `${datePart}T00:00:00`;
}

export function buildDateRangeFromGridItem(item, options = {}) {
  const value = item?.value;
  const operatorValue = item?.operator ?? item?.operatorValue; // v7: operator, v5 legacy: operatorValue
  const {
    serializeFrom = defaultSerialize,
    serializeTo = defaultSerialize,
    sameDayUsesTo = false,
  } = options;

  if (!hasValue(value)) return {};

  if (operatorValue === "between") {
    const from = Array.isArray(value) ? value[0] : null;
    const to = Array.isArray(value) ? value[1] : null;
    return {
      fechaFrom: from ? serializeFrom(from) : "",
      fechaTo: to ? serializeTo(to) : "",
    };
  }

  const sameDayValue = Array.isArray(value) ? value[0] || "" : value;

  return {
    fechaFrom: sameDayValue ? serializeFrom(sameDayValue) : "",
    fechaTo: sameDayUsesTo && sameDayValue ? serializeTo(sameDayValue) : "",
  };
}

export function buildDateTimeRangeFromGridItem(item) {
  return buildDateRangeFromGridItem(item, {
    serializeFrom: (value) => toDateTimeBoundary(value, "start"),
    serializeTo: (value) => toDateTimeBoundary(value, "end"),
    sameDayUsesTo: true,
  });
}
