import { Box, Typography } from "@mui/material";
import { getTimeSlots, SLOT_HEIGHT, getEventPosition, dayjs } from "../utils/calendarUtils";
import { calculateEventColumns } from "../utils/eventLayout";

const TIME_LABEL_WIDTH = 56;

const EventBlock = ({ event }) => {
  const { top, height } = getEventPosition(event);
  const leftPct  = (event._col / event._totalCols) * 100;
  const widthPct = (1 / event._totalCols) * 100;

  return (
    <Box
      sx={{
        position: "absolute",
        top,
        height,
        left:  `calc(${leftPct}% + 1px)`,
        width: `calc(${widthPct}% - 2px)`,
        bgcolor: event.color || "#34a853",
        color: "white",
        borderRadius: 0.75,
        px: 0.5,
        py: 0.25,
        overflow: "hidden",
        zIndex: 1,
        boxSizing: "border-box",
        cursor: "default",
      }}
    >
      <Typography variant="caption" sx={{ fontWeight: 600, display: "block", lineHeight: 1.3 }}>
        {event.title}
      </Typography>
      <Typography variant="caption" sx={{ opacity: 0.85, fontSize: "0.65rem" }}>
        {dayjs(event.start).format("HH:mm")} – {dayjs(event.end).format("HH:mm")}
      </Typography>
    </Box>
  );
};

const DayColumn = ({ events }) => {
  const slots  = getTimeSlots();
  const laidOut = calculateEventColumns(events || []);

  return (
    <Box sx={{ flex: 1, position: "relative", borderLeft: "1px solid", borderColor: "divider", minWidth: 0 }}>
      {slots.map((slot) => (
        <Box
          key={`${slot.hour}-${slot.minute}`}
          sx={{
            height: SLOT_HEIGHT,
            borderBottom: "1px solid",
            borderColor: slot.minute === 0 ? "divider" : "action.hover",
          }}
        />
      ))}
      {laidOut.map((event, i) => (
        <EventBlock key={i} event={event} />
      ))}
    </Box>
  );
};

// columns: Array<{ label: string, events: Array }>
// showHeader: mostrar fila con nombre del día (vista semana)
const TimeGrid = ({ columns, showHeader = false }) => {
  const slots = getTimeSlots();

  return (
    <Box sx={{ display: "flex", flexDirection: "column", overflow: "hidden", height: "100%" }}>
      {showHeader && (
        <Box sx={{ display: "flex", flexShrink: 0 }}>
          <Box sx={{ width: TIME_LABEL_WIDTH, flexShrink: 0 }} />
          {columns.map((col, i) => (
            <Box
              key={i}
              sx={{
                flex: 1,
                textAlign: "center",
                py: 0.5,
                borderLeft: "1px solid",
                borderColor: "divider",
                borderBottom: "2px solid",
                borderBottomColor: "primary.main",
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 600, textTransform: "capitalize" }}>
                {col.label}
              </Typography>
            </Box>
          ))}
        </Box>
      )}

      <Box sx={{ display: "flex", overflowY: "auto", flex: 1 }}>
        {/* Etiquetas de hora */}
        <Box sx={{ width: TIME_LABEL_WIDTH, flexShrink: 0 }}>
          {slots.map((slot) => (
            <Box
              key={`${slot.hour}-${slot.minute}`}
              sx={{ height: SLOT_HEIGHT, display: "flex", alignItems: "flex-start", pr: 1, pt: 0.25 }}
            >
              {slot.minute === 0 && (
                <Typography variant="caption" sx={{ color: "text.secondary", fontSize: "0.7rem" }}>
                  {slot.label}
                </Typography>
              )}
            </Box>
          ))}
        </Box>

        {/* Columnas de días */}
        {columns.map((col, i) => (
          <DayColumn key={i} events={col.events} />
        ))}
      </Box>
    </Box>
  );
};

export default TimeGrid;
