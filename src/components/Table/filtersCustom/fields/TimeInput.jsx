import * as React from "react";
import TextField from "@mui/material/TextField";

export function TimeInput({ item, applyValue }) {
  return (
    <TextField
      label="Hora"
      type="time"
      value={item.value || ""}
      onChange={(e) => applyValue({ ...item, value: e.target.value })}
      size="small"
      slotProps={{ inputLabel: { shrink: true } }}
      sx={{ p: 1 }}
    />
  );
}
