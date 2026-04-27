import { Box, Typography } from "@mui/material";
import { getWeekDays, isSameDay, dayjs } from "../utils/calendarUtils";

const AgendaView = ({ events, currentDate }) => {
  const days = getWeekDays(currentDate);

  return (
    <Box sx={{ overflowY: "auto", height: "100%" }}>
      {days.map((day) => {
        const dayEvents = (events || [])
          .filter((e) => isSameDay(e.start, day))
          .sort((a, b) => new Date(a.start) - new Date(b.start));

        return (
          <Box key={day.valueOf()}>
            <Box
              sx={{
                px: 2,
                py: 0.75,
                bgcolor: "primary.main",
                color: "white",
                position: "sticky",
                top: 0,
                zIndex: 1,
              }}
            >
              <Typography variant="subtitle2" sx={{ textTransform: "capitalize" }}>
                {day.format("dddd D [de] MMMM")}
              </Typography>
            </Box>

            {dayEvents.length === 0 ? (
              <Typography
                variant="body2"
                sx={{ px: 2, py: 1.5, color: "text.disabled", fontStyle: "italic" }}
              >
                Sin audiencias
              </Typography>
            ) : (
              dayEvents.map((event, i) => (
                <Box
                  key={i}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    px: 2,
                    py: 1,
                    borderBottom: "1px solid",
                    borderColor: "divider",
                    "&:hover": { bgcolor: "action.hover" },
                  }}
                >
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      bgcolor: event.color || "#34a853",
                      flexShrink: 0,
                    }}
                  />
                  <Typography variant="body2" sx={{ fontWeight: 500, flex: 1 }}>
                    {event.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "text.secondary", whiteSpace: "nowrap" }}>
                    {dayjs(event.start).format("HH:mm")} – {dayjs(event.end).format("HH:mm")}
                  </Typography>
                </Box>
              ))
            )}
          </Box>
        );
      })}
    </Box>
  );
};

export default AgendaView;
