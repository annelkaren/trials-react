import * as React from "react";
import TextField from "@mui/material/TextField";
import Stack from "@mui/material/Stack";

export function DateRangeInput(props) {
  const { item, applyValue } = props;

  const value = item.value || ["", ""];
  const from = value[0];
  const to = value[1];

  return (
    <Stack direction="row" spacing={1} sx={{ p: 1 }}>
      <TextField
        label="Desde"
        type="date"
        value={from}
        onChange={(e) => applyValue({ ...item, value: [e.target.value, to] })}
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        label="Hasta"
        type="date"
        value={to}
        onChange={(e) => applyValue({ ...item, value: [from, e.target.value] })}
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
      />
    </Stack>
  );
}
