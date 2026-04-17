import { Box, Button, Typography } from "@mui/material";

const VIEW_LABELS = { day: "Día", week: "Semana", agenda: "Agenda" };

const CalendarToolbar = ({ title, view, onToday, onNext, onViewChange }) => (
  <Box sx={{ flexShrink: 0 }}>
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", px: 1.25, py: 1 }}>
      <Button variant="contained" className="button-save" onClick={onToday}>
        Hoy
      </Button>
      <Typography variant="h6" sx={{ fontWeight: 500, textTransform: "capitalize" }}>
        {title}
      </Typography>
      <Button variant="contained" className="button-save" onClick={onNext}>
        Siguiente
      </Button>
    </Box>

    <Box sx={{ display: "flex", justifyContent: "space-evenly", px: 1.25, pb: 1 }}>
      {["day", "week", "agenda"].map((v) => (
        <Button
          key={v}
          size="small"
          variant={view === v ? "contained" : "outlined"}
          className="button-save"
          onClick={() => onViewChange(v)}
        >
          {VIEW_LABELS[v]}
        </Button>
      ))}
    </Box>
  </Box>
);

export default CalendarToolbar;
