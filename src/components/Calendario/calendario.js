import React from "react";
import { Calendar, dayjsLocalizer } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import dayjs from "dayjs";

// Función localizadora usando dayjs
const localizer = dayjsLocalizer(dayjs);

const CalendarComponent = ({ events }) => {

  // Estilo de contenedor flexible para el calendario
  const calendarStyles = {
    height: "600px",
    width: "100%",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
    padding: "10px",
    backgroundColor: "#fff",
  };

  return (
    <div style={calendarStyles}>
      <Calendar
        localizer={localizer}
        events={events}
        defaultView="month" // Vista por defecto
        step={30} // Intervalos de 30 minutos
        timeslots={2} // Espaciado de los horarios
        messages={{
          today: 'Hoy',
          previous: 'Anterior',
          next: 'Siguiente',
          month: 'Mes',
          week: 'Semana',
          day: 'Día',
          agenda: 'Agenda',
          date: 'Fecha',
          noEventsInRange: 'No hay eventos en este rango',
          showMore: (total) => `+ Ver más (${total})`,
        }}
        startAccessor="start"
        endAccessor="end"
      />
    </div>
  );
};

export default CalendarComponent;
