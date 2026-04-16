import * as React from "react";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";

export function TimeRangeInput({ item, applyValue }) {
  const value = item.value || ["", ""];
  const [from, to] = value;

  return (
    <Stack direction="row" spacing={1} sx={{ p: 1 }}>
      <TextField
        label="Hora inicio"
        type="time"
        value={from}
        onChange={(e) => applyValue({ ...item, value: [e.target.value, to] })}
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        label="Hora fin"
        type="time"
        value={to}
        onChange={(e) => applyValue({ ...item, value: [from, e.target.value] })}
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
      />
    </Stack>
  );
}
