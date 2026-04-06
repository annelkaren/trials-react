import { DateRangeInput } from "../fields/DateRangeInput";

export const dateBetweenOperator = {
  label: "Entre",
  value: "between",
  getApplyFilterFn: (filterItem) => {
    if (!filterItem.value) return null;
    return () => true;
  },
  InputComponent: DateRangeInput,
};
