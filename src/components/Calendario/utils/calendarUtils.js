import dayjs from "dayjs";
import "dayjs/locale/es";
import weekday from "dayjs/plugin/weekday";

dayjs.extend(weekday);
dayjs.locale("es");

export const DAY_START_HOUR = 7;
export const DAY_END_HOUR = 21;
export const SLOT_MINUTES = 30;
export const SLOT_HEIGHT = 48; // px por slot de 30min

export function getWeekDays(date) {
  const monday = dayjs(date).weekday(0); // lunes con locale 'es'
  return Array.from({ length: 7 }, (_, i) => monday.add(i, "day"));
}

export function getTimeSlots() {
  const slots = [];
  for (let h = DAY_START_HOUR; h < DAY_END_HOUR; h++) {
    slots.push({ hour: h, minute: 0,  label: `${String(h).padStart(2, "0")}:00` });
    slots.push({ hour: h, minute: 30, label: `${String(h).padStart(2, "0")}:30` });
  }
  return slots;
}

export function getEventPosition(event) {
  const start = dayjs(event.start);
  const end   = dayjs(event.end);
  const startMin = start.hour() * 60 + start.minute();
  const endMin   = end.hour()   * 60 + end.minute();
  const dayStartMin = DAY_START_HOUR * 60;

  const top    = ((startMin - dayStartMin) / SLOT_MINUTES) * SLOT_HEIGHT;
  const height = ((endMin - startMin)      / SLOT_MINUTES) * SLOT_HEIGHT;

  return {
    top:    Math.max(0, top),
    height: Math.max(SLOT_HEIGHT / 2, height),
  };
}

export function isSameDay(d1, d2) {
  return dayjs(d1).isSame(dayjs(d2), "day");
}

export function formatWeekTitle(date) {
  const days = getWeekDays(date);
  return `${days[0].format("D MMM")} – ${days[6].format("D MMM YYYY")}`;
}

export function formatDayTitle(date) {
  return dayjs(date).format("dddd, D [de] MMMM [de] YYYY");
}

export { dayjs };
