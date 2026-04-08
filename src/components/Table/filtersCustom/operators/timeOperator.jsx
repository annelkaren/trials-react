import { TimeInput } from "../fields/TimeInput";

export const timeOperator = {
  label: "Desde",
  value: "timeFrom",
  getApplyFilterFn: (filterItem) => {
    if (!filterItem.value) return null;
    return () => true;
  },
  InputComponent: TimeInput,
};
