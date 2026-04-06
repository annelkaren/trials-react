import React, { useMemo } from "react";
import { useLocation } from "react-router-dom";
import useMenuItems from "../../hooks/Menu/useMenuItems";
import { useJuicio } from "./JuicioContext";
import { useExpediente } from "./ExpedienteContext";
import { useNumAcuerdoContext } from "./NumAcuerdoContext";
import { useTooltipB } from "./TooltipContext";
import { buildBreadcrumbModel } from "./breadcrumbBuilder";
import BreadcrumbsView from "./BreadcrumbsView";

const Breadcrumbs = ({ mode = "trail", titleOverride = "", className = "" }) => {
  const location = useLocation();
  const { items } = useMenuItems();
  const { juicioSeleccionado } = useJuicio();
  const { expedienteSeleccionado } = useExpediente();
  const { numAcuerdo } = useNumAcuerdoContext();
  const { tooltipBTitle } = useTooltipB();

  const { crumbs, showTooltip } = useMemo(
    () =>
      buildBreadcrumbModel({
        pathname: location.pathname,
        items,
        context: {
          juicioSeleccionado,
          expedienteSeleccionado,
          numAcuerdo,
          locationState: location.state,
        },
      }),
    [
      location.pathname,
      location.state,
      items,
      juicioSeleccionado,
      expedienteSeleccionado,
      numAcuerdo,
    ]
  );

  return (
    <BreadcrumbsView
      className={className}
      crumbs={crumbs}
      mode={mode}
      showTooltip={showTooltip}
      titleOverride={titleOverride}
      tooltipTitle={tooltipBTitle}
    />
  );
};

export default Breadcrumbs;
