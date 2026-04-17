import { useState } from "react";
import { Box } from "@mui/material";
import { useTheme } from "@mui/material/styles";

import CalendarToolbar from "./components/CalendarToolbar";
import TimeGrid        from "./components/TimeGrid";
import AgendaView      from "./components/AgendaView";
import {
  getWeekDays,
  isSameDay,
  formatWeekTitle,
  formatDayTitle,
  dayjs,
} from "./utils/calendarUtils";

const CalendarComponent = ({ events = [] }) => {
  const theme = useTheme();
  const [view, setView]               = useState("week");
  const [currentDate, setCurrentDate] = useState(new Date());

  const goToToday = () => setCurrentDate(new Date());
  const goToNext  = () =>
    setCurrentDate((d) =>
      view === "day"
        ? dayjs(d).add(1, "day").toDate()
        : dayjs(d).add(1, "week").toDate()
    );

  const title = view === "day"
    ? formatDayTitle(currentDate)
    : formatWeekTitle(currentDate);

  const weekDays    = getWeekDays(currentDate);
  const weekColumns = weekDays.map((day) => ({
    label:  day.format("ddd D"),
    events: events.filter((e) => isSameDay(e.start, day)),
  }));
  const dayColumn = [{
    label:  dayjs(currentDate).format("dddd D"),
    events: events.filter((e) => isSameDay(e.start, currentDate)),
  }];

  return (
    <Box
      sx={{
        height: "100vh",
        p: 1.25,
        borderRadius: 2.5,
        boxShadow: "0 4px 10px rgba(2,2,2,0.1)",
        bgcolor: "background.paper",
        color: "text.primary",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CalendarToolbar
        title={title}
        view={view}
        onToday={goToToday}
        onNext={goToNext}
        onViewChange={setView}
      />
      <Box sx={{ flex: 1, overflow: "hidden" }}>
        {view === "agenda" && <AgendaView events={events} currentDate={currentDate} />}
        {view === "week"   && <TimeGrid columns={weekColumns} showHeader />}
        {view === "day"    && <TimeGrid columns={dayColumn} />}
      </Box>
    </Box>
  );
};

export default CalendarComponent;
