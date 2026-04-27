import TextField from "@mui/material/TextField";

export const dateIsSameDayOperator = {
  label: "Es igual (día)",
  value: "isSameDay",
  getApplyFilterFn: (filterItem) => {
    if (!filterItem.value) return null;
    return () => true;
  },
  InputComponent: (props) => (
    <TextField
      label="Fecha"
      type="date"
      value={props.item.value || ""}
      onChange={(e) =>
        props.applyValue({ ...props.item, value: e.target.value })
      }
      size="small"
      slotProps={{ inputLabel: { shrink: true } }}
      sx={{ p: 1 }}
    />
  ),
};
