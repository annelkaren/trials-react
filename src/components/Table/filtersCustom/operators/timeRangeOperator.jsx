import { TimeRangeInput } from "../fields/TimeRangeInput";

export const timeRangeOperator = {
  label: "Rango de horas",
  value: "timeRange",
  getApplyFilterFn: (filterItem) => {
    if (!filterItem.value) return null;
    return () => true;
  },
  InputComponent: TimeRangeInput,
};
