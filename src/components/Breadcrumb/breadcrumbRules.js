export const NON_LINK_PATHS = new Set([
  "/api/bandeja/entrada/correccion",
  "/api/bandeja",
  "/api/bandeja/expediente/detalle",
]);

const rootCrumb = { path: "/", label: "Inicio", disableLink: false };
const registroCrumb = { path: "registro", label: "Registro", disableLink: true };

const buildExpedienteTrail = (expedienteSeleccionado) => [
  rootCrumb,
  { path: "/api/bandeja", label: "Bandeja", disableLink: true },
  { path: "/api/bandeja/asignados", label: "Asignado", disableLink: false },
  {
    path: `/api/bandeja/expediente/${expedienteSeleccionado ?? ""}`,
    label: expedienteSeleccionado ?? "Expediente",
    disableLink: true,
  },
];

const buildDemandasTrail = ({
  pathname,
  lastLabel,
  demandasLinkDisabled = false,
  esPenal = false,
}) => [
    rootCrumb,
    registroCrumb,
    {
      path: "/api/workflow/demanda",
      label: esPenal ? "Causas" : "Demandas",
      disableLink: demandasLinkDisabled,
    },
    ...(lastLabel
      ? [
        {
          path: pathname,
          label: lastLabel,
          disableLink: true,
        },
      ]
      : []),
  ];

const buildAudienciasTrail = ({ pathname, lastLabel, audienciasLinkDisabled = false }) => [
  rootCrumb,
  { path: "/api/bandeja", label: "Bandeja", disableLink: true },
  { path: "/api/bandeja/audiencias", label: "Audiencias", disableLink: audienciasLinkDisabled },
  ...(lastLabel
    ? [{ path: pathname, label: lastLabel, disableLink: true }]
    : []),
];

const isSedeEditPath = (pathname) => /^\/api\/core\/sedes\/[^/]+\/edit$/.test(pathname);

export function applyBreadcrumbRules({ pathname, crumbs, context }) {
  const { juicioSeleccionado, expedienteSeleccionado, numAcuerdo, locationState } = context;

  const esPenal = ["penal", "justicia para adolescentes"].includes(
    juicioSeleccionado?.materia?.toLowerCase()
  );

  const nextCrumbs = [...crumbs];
  let showTooltip = false;

  if (isSedeEditPath(pathname)) {
    return {
      crumbs: [
        rootCrumb,
        ...nextCrumbs.filter((crumb) => crumb.path !== rootCrumb.path),
        { path: pathname, label: "Editar sede", disableLink: true },
      ],
      showTooltip,
    };
  }

  if (pathname.startsWith("/api/bandeja/notificaciones/sala")) {
    const salaCrumbs = [
      rootCrumb,
      { path: "/api/bandeja/notificaciones/sala", label: "Rastreo e-mail", disableLink: pathname === "/api/bandeja/notificaciones/sala" }
    ];

    if (pathname.includes("/crear")) {
      salaCrumbs.push({ path: pathname, label: "Crear notificación", disableLink: true });
    } else if (pathname.includes("/detalle")) {
      salaCrumbs.push({ path: pathname, label: "Detalle", disableLink: true });
    }

    return { crumbs: salaCrumbs, showTooltip };
  }

  switch (pathname) {
    case "/api/workflow/demanda":
      return {
        crumbs: buildDemandasTrail({
          pathname,
          demandasLinkDisabled: true,
          esPenal,
        }),
        showTooltip,
      };
    case "/api/workflow/create-demanda":
    case "/api/workflow/demanda/add":
    case "/api/workflow/demanda/familiar":
    case "/api/workflow/demanda/penal":
      return {
        crumbs: buildDemandasTrail({
          pathname,
          lastLabel: esPenal ? "Crear causa" : "Crear demanda",
          esPenal,
        }),
        showTooltip,
      };
    case "/api/bandeja/expediente":
      return { crumbs: buildExpedienteTrail(expedienteSeleccionado), showTooltip };
    case "/api/bandeja/expediente/notificacionesAcuerdo":
      return {
        crumbs: [
          ...buildExpedienteTrail(expedienteSeleccionado),
          {
            path: `/api/bandeja/expediente/${expedienteSeleccionado ?? ""}/${numAcuerdo ?? ""}`,
            label: `Acuerdo ${numAcuerdo ?? ""}`.trim(),
            disableLink: true,
          },
        ],
        showTooltip,
      };
    case "/api/bandeja/expediente/detalle":
      return {
        crumbs: [
          { path: "/api/bandeja/expediente/detalle", label: "Detalle", disableLink: true },
          {
            path: `/api/bandeja/expediente/detalle/${expedienteSeleccionado ?? ""}`,
            label: expedienteSeleccionado ?? "Expediente",
            disableLink: true,
          },
        ],
        showTooltip,
      };
    case "/api/agregar-participante":
      return {
        crumbs: [
          ...nextCrumbs,
          {
            path: `/expediente/${expedienteSeleccionado ?? ""}/api/agregar-participante`,
            label: `${expedienteSeleccionado ?? "Expediente"} / Agregar participante`,
            disableLink: true,
          },
        ],
        showTooltip,
      };
    case "/api/bandeja/expediente/agregarAcuerdo": {
      const titulo = locationState?.item?.acuerdoId ? "Editar acuerdo" : "Agregar acuerdo";
      return {
        crumbs: [
          ...nextCrumbs,
          {
            path: `/api/bandeja/expediente/${expedienteSeleccionado ?? ""}`,
            label: `${expedienteSeleccionado ?? "Expediente"} / ${titulo}`,
            disableLink: true,
          },
        ],
        showTooltip,
      };
    }
    case "/api/workflow/acuerdo/acuerdoNotificacion":
      return {
        crumbs: [
          ...nextCrumbs,
          {
            path: `/api/bandeja/expediente/${expedienteSeleccionado ?? ""}`,
            label: `${expedienteSeleccionado ?? "Expediente"} / Notificaciones`,
            disableLink: true,
          },
        ],
        showTooltip,
      };
    case "/api/workflow/exhorto/salida":
      return {
        crumbs: [
          ...nextCrumbs,
          {
            path: `/api/workflow/exhorto/salida/${expedienteSeleccionado ?? ""}`,
            label: `${expedienteSeleccionado ?? "Expediente"} / Agregar exhorto salida`,
            disableLink: true,
          },
        ],
        showTooltip,
      };
    case "/api/core/personal/edit": {
      const titulo = locationState?.item?.id ? "Editar personal" : "Agregar personal";
      return {
        crumbs: [
          rootCrumb,
          { path: "catalogo", label: "Catálogo", disableLink: true },
          { path: "/api/core/personas", label: "Personal", disableLink: false },
          { path: "/api/core/personal/edit", label: titulo, disableLink: true },
        ],
        showTooltip,
      };
    }
    case "/api/workflow/demanda/edit":
      return {
        crumbs: [
          rootCrumb,
          { path: "/api/bandeja/entrada", label: "Bandeja", disableLink: true },
          { path: "/api/bandeja/entrada", label: "Entrada", disableLink: true },
          { path: "/api/workflow/demanda/edit", label: "Demanda", disableLink: true },
          { path: "/api/workflow/demanda/edit", label: "Corrección anexos", disableLink: true },
        ],
        showTooltip,
      };
    case "/api/workflow/exhorto/edit":
      return {
        crumbs: [
          rootCrumb,
          { path: "/api/bandeja/entrada", label: "Bandeja", disableLink: true },
          { path: "/api/bandeja/entrada", label: "Entrada", disableLink: true },
          { path: "/api/workflow/exhorto/edit", label: "Exhorto", disableLink: true },
          { path: "/api/workflow/exhorto/edit", label: "Corrección anexos", disableLink: true },
        ],
        showTooltip,
      };
    case "/api/bandeja/listaestrado":
      return {
        crumbs: [
          rootCrumb,
          { path: "/api/bandeja/listaestrado", label: "Bandeja", disableLink: true },
          { path: "/api/bandeja/listaestrado", label: "Lista Estrados", disableLink: true },
        ],
        showTooltip,
      };
    case "/api/workflow/amparo":
      return {
        crumbs: [
          rootCrumb,
          { path: "/api/workflow/amparo", label: "Registro", disableLink: true },
          { path: "/api/workflow/amparo", label: "Amparo", disableLink: true },
        ],
        showTooltip,
      };
    case "/api/workflow/documentoContenido":
      return {
        crumbs: [
          rootCrumb,
          { path: "/api/workflow/documentoContenido", label: "Bandeja", disableLink: true },
          { path: "/api/workflow/documentoContenido", label: "Oficios", disableLink: true },
          { path: "/api/workflow/documentoContenido", label: "Editar oficio", disableLink: true },
        ],
        showTooltip,
      };
    case "/api/workflow/oficio": {
      const expediente = locationState?.item?.expediente;
      if (expediente) {
        return {
          crumbs: [
            rootCrumb,
            {
              path: "/api/workflow/oficio",
              label: expedienteSeleccionado ?? expediente,
              disableLink: true,
            },
          ],
          showTooltip,
        };
      }
      return { crumbs: nextCrumbs, showTooltip };
    }
    case "/api/bandeja/audiencias":
      showTooltip = true;
      return {
        crumbs: buildAudienciasTrail({ pathname, audienciasLinkDisabled: true }),
        showTooltip,
      };
    case "/api/bandeja/audiencias/crearAudiencias":
      return {
        crumbs: buildAudienciasTrail({ pathname, lastLabel: "Crear audiencia" }),
        showTooltip,
      };
    case "/api/bandeja/audiencias/vista":
      return {
        crumbs: buildAudienciasTrail({ pathname, lastLabel: "Detalle audiencia" }),
        showTooltip,
      };
    case "/api/bandeja/audiencias/asistencia":
      return {
        crumbs: buildAudienciasTrail({ pathname, lastLabel: "Asistencia audiencia" }),
        showTooltip,
      };
    case "/api/bandeja/reprogramarAudiencias":
      return {
        crumbs: buildAudienciasTrail({ pathname, lastLabel: "Reprogramar audiencia" }),
        showTooltip,
      };
    default:
      break;
  }

  if (juicioSeleccionado && ["/api/workflow/demanda/add", "/api/workflow/demanda/familiar"].includes(pathname)) {
    nextCrumbs.push({
      path: `/api/workflow/demanda/${juicioSeleccionado.id}`,
      label: juicioSeleccionado.nombre,
      disableLink: true,
    });
  }

  return { crumbs: nextCrumbs, showTooltip };
}
