import { createBrowserRouter, redirect } from 'react-router-dom';
import Layout from '@/layouts/Layout';
import Juzgados from '@/pages/Catalogos/Juzgados/Juzgados';
import Materias from '@/pages/Catalogos/Materias/Materias';
import ListaValor from '@/pages/Catalogos/ListaValor/ListaValor';
import Home from '@/pages/Home/Home';
import Personas from '@/pages/Catalogos/Personas/Personas';
import Oficialias from '@/pages/Catalogos/Oficialias/Oficialias';
import Salas from '@/pages/Catalogos/Salas/Salas';
import Digitalizacion from '@/pages/Bandejas/Entrada/AccionesRapidas/Digitalizacion/Digitalizacion';
import Bandeja from '@/pages/Bandejas/Entrada/Bandeja';
import BandejaSalida from '@/pages/Bandejas/Salida/BandejaSalida';
import BandejaOficios from '@/pages/Bandejas/Oficios/BandejaOficios';
import Institucion from '@/pages/Catalogos/Instituciones/Institucion';
import Bloque from '@/pages/Catalogos/Bloques/Bloque';
import BandejaAsignados from '@/pages/Bandejas/Asignado/BandejaAsignados';
import Asignado from '@/pages/Bandejas/Asignado/detalle/Asignado';
import DetalleExpediente from '@/pages/Bandejas/Asignado/detalle/Tabs/General/DetalleExpediente';
import RegistroOficios from '@/pages/Registro/Oficios/RegistroOficios';
import DigitalizacionOficios from '@/pages/Registro/Oficios/Digitalizacion/DigitalizacionOficios';
import AcuerdoNotificacion from '@/pages/Bandejas/Asignado/detalle/Tabs/Acuerdo/Notificaciones/AcuerdoNotificacion';
import CrearAcuerdo from '@/pages/Bandejas/Asignado/detalle/Tabs/Acuerdo/CrearAcuerdoSentencia';
import FormDemandaPadre from '@/pages/Registro/Demanda/Form/FormDemandaPadre';
import BandejaEnvios from '@/pages/Bandejas/Envios/BandejaEnvios';
import Impresiones from '@/pages/Bandejas/Impresiones/Impresiones';
import BandejaDevueltos from '@/pages/Bandejas/Devueltos/BandejaDevueltos';
import Prorrogas from '@/pages/Bandejas/Prorrogas/Prorrogas';
import Asistencia from '@/pages/Bandejas/Audiencias/Tabs/Asistencia';

//Formularios
import ProtectedRoute from './ProtectedRoute';
import CreateJuzgado from '@/pages/Catalogos/Juzgados/CRUD/CreateJuzgado';
import EditJuzgado from '@/pages/Catalogos/Juzgados/CRUD/EditJuzgado';
import CreateListaValor from '@/pages/Catalogos/ListaValor/CRUD/CreateListaValor';
import EditListaValor from '@/pages/Catalogos/ListaValor/CRUD/EditListaValor';
import CreateOficialia from '@/pages/Catalogos/Oficialias/CRUD/CreateOficialia';
import EditOficialia from '@/pages/Catalogos/Oficialias/CRUD/EditOficialia';
import Sede from '@/pages/Catalogos/Sedes/Sede';
import CreateSede from '@/pages/Catalogos/Sedes/Form/CreateSede';
import EditSede from '@/pages/Catalogos/Sedes/Form/EditSede';
import Demanda from '@/pages/Registro/Demanda/Demanda';
import Promocion from '@/pages/Registro/Promocion/Promocion';
import EditPromocion from '@/pages/Registro/Promocion/Form/EditPromocion';
import FormDemanda from '@/pages/Registro/Demanda/Form/FormDemanda';
import FormDemandaFamiliar from '@/pages/Registro/Demanda/Form/FormFamiliar/FormDemandaFamiliar';
import EditPersona from '@/pages/Catalogos/Personas/CRUD/Formulario/EditPersona';
import CreateSala from '@/pages/Catalogos/Salas/CRUD/CreateSala';
import EditSala from '@/pages/Catalogos/Salas/CRUD/EditSala';
import EditFormDemanda from '@/pages/Registro/Demanda/Form/EditFormDemanda';
import ListaEstrado from '@/pages/Bandejas/ListaEstrados/ListaEstrado';
import CreateInstitucion from '@/pages/Catalogos/Instituciones/Form/CreateInstitucion';
import EditInstitucion from '@/pages/Catalogos/Instituciones/Form/EditInstitucion';
import CreateBloque from '@/pages/Catalogos/Bloques/Form/CreateBloque';
import EditBloque from '@/pages/Catalogos/Bloques/Form/EditBloque';
import FormularioExhortos from '@/pages/Registro/Exhorto/Form/FormExhorto';
import Carpeta from '@/pages/Bandejas/Carpeta/Carpeta';
import Apelacion from '@/pages/Registro/Apelacion/Apeleacion';
import Recepcion from '@/pages/Bandejas/Recepcion/Recepcion';
import RecepcionList from '@/pages/Bandejas/Recepcion/RecepcionList';
import Amparo from '@/pages/Registro/Amparo/Amparo';
import BandejaAudienciasGenerales from '@/pages/Bandejas/Audiencias/BandejaAudienciasGenerales';
import RegistrosAntiguos from '@/pages/Registro/RegistrosAntiguos/RegistrosAntiguos';
import AgregarParticipante from '@/pages/Bandejas/Asignado/detalle/Tabs/General/TabsParticipante/AgregarParticipante';
import EditFormExhorto from '@/pages/Registro/Exhorto/Form/EditFormExhorto';
import FormularioExhortoSalida from '@/pages/Registro/Exhorto/ExhortoSalida/FormExhortoSalida';
import VistaAudienciaGeneral from '@/pages/Bandejas/Audiencias/VistaAudienciaGeneral';
import SentenciaPublica from '@/pages/Registro/Sentencia/Publica/SentenciaPublica';
import LibroGobierno from '@/pages/LibroGobierno/Buscador/LibroGobierno';
import Notificacion from '@/pages/Bandejas/Notificacion/Notificacion';
import ReprogramarAudiencia from '@/pages/Bandejas/Audiencias/Form/ReprogramarAudiencia';
import Transferencia from '@/pages/Transferencia/Transferencia';
import NotificacionesAcuerdoTable from '@/pages/Bandejas/Asignado/detalle/Tabs/Acuerdo/Notificaciones/NotificacionesAcuerdoTable';
import FormularioAudiencia from '@/pages/Bandejas/Audiencias/Form/FormAudiencias';
import Calendarios from '@/pages/Catalogos/Calendarios/Calendarios';
import ArchivoJudicial from "@/pages/LibroGobierno/ArchivoJudicial/ArchivoJudicial";
import FormDemandaPenal from '@/pages/Registro/Demanda/Form/FormPenal/FormDemandaPenal';
import Concepto from '@/pages/Catalogos/Conceptos/Concepto';
import FormConcepto from '@/pages/Catalogos/Conceptos/Form/FormConcepto';
import EditConcepto from '@/pages/Catalogos/Conceptos/Form/EditConcepto';
import ReasignacionExpediente from '@/pages/Registro/ReasignacionExpedientes/ReasignacionExpediente';
import Estadistica from '@/pages/Estadistica/Estadistica';
import FormularioMigracion from '@/pages/Registro/Migracion/FormularioMigracion';
import BandejaMigracion from '@/pages/Bandejas/Migracion/BandejaMigracion';
import PromocionSinExpediente from '@/pages/Registro/PromocionSInExpediente/PromocionSinExpediente';
import PromocionSinExpedienteTable from '@/pages/Bandejas/PromocionSinExpediente/PromocionSinExpedienteTable';
import ArchivoJudicialEnvios from '@/pages/Bandejas/ArchivoJudicial/Envios/Envios';
import Historico from '@/pages/Bandejas/ArchivoJudicial/Historico/Historico';
import ArchivoJudicialRecibidos from '@/pages/Bandejas/ArchivoJudicial/Recibidos/Recibidos';
import ArchivoJudicialSolicitudes from '@/pages/Bandejas/ArchivoJudicial/Solicitudes/Solicitudes';
import NotificacionesSala from '@/pages/Bandejas/NotificacionesSala/NotificacionesSala';
import CrearNotificacionSala from '@/pages/Bandejas/NotificacionesSala/CrearNotificacionSala';
import EntradaOficio from '@/pages/CentralComisarios/Entrada';
import OficiosAsignados from '@/pages/CentralComisarios/Oficios';
import BandejaTurno from '@/pages/Visitaduria/Turnos/Turno';
import Visitaduria from '@/pages/Visitaduria/Acuerdos/Acuerdos';
import BandejaOficialia from '@/pages/Visitaduria/Oficialias/Oficialia';
import OficiosEnviados from '@/pages/CentralComisarios/Enviados';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        path: '/',
        loader: () => redirect('/home'), // Redirige de '/' a '/home' automáticamente
      },
      {
        path: '/home', // Ruta para Home
        element:
          <Home />, // Componente que manejará esta ruta


      },
      {
        path: '/api/core/juzgados', // Ruta para juzgados
        element: (
          <ProtectedRoute>
            <Juzgados />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/oficialias',
        element: (
          <ProtectedRoute>
            <Oficialias />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/recursos', // Ruta para recursos 
        element: <Home />,
      },
      {
        path: '/api/core/personas',
        element: (
          <ProtectedRoute>
            <Personas />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/personal/edit',
        element: (
          <ProtectedRoute>
            <EditPersona />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/materias',
        element: (
          <ProtectedRoute>
            <Materias />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/oficialias/crear_oficialia',
        element: (
          <ProtectedRoute>
            <CreateOficialia />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/oficialias/:oficialiaId/editar-oficialia',
        element: (
          <ProtectedRoute>
            <EditOficialia />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/juzgados/crear_juzgado',
        element: (
          <ProtectedRoute>
            <CreateJuzgado />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/juzgados/:juzgadoId/editar-juzgado',
        element: (
          <ProtectedRoute>
            <EditJuzgado />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/listavalor',
        element: (
          <ProtectedRoute>
            <ListaValor />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/listavalor/add',
        element: (
          <ProtectedRoute>
            <CreateListaValor />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/listavalor/edit',
        element: (
          <ProtectedRoute>
            <EditListaValor />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/sedes',
        element: (
          <ProtectedRoute>
            <Sede />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/sedes/crear-sede',
        element: (
          <ProtectedRoute>
            <CreateSede />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/sedes/:sedeId/editar-sede',
        element: (
          <ProtectedRoute>
            <EditSede />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/workflow/demanda',
        element: (
          <ProtectedRoute>
            <Demanda />
          </ProtectedRoute>
        ),
      },

      {
        path: '/api/workflow/exhorto',
        element: (
          <ProtectedRoute>
            <FormularioExhortos />
          </ProtectedRoute>
        ),
      },

      {
        path: '/api/workflow/demanda/add',
        element: (
          <ProtectedRoute>
            <FormDemanda />
          </ProtectedRoute>
        ),
      },

      {
        path: '/api/workflow/demanda/edit',
        element: (
          <ProtectedRoute>
            <EditFormDemanda />
          </ProtectedRoute>
        ),
      },


      {
        path: '/api/workflow/demanda/familiar',
        element: (
          <ProtectedRoute>
            <FormDemandaFamiliar />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/workflow/promocion',
        element: (
          <ProtectedRoute>
            <Promocion />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/bandeja/entrada/correccion/promocion',
        element: (
          <ProtectedRoute>
            <EditPromocion />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/salas',
        element: (
          <ProtectedRoute>
            <Salas />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/salas/editar_salas',
        element: (
          <ProtectedRoute>
            <EditSala />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/salas/crear_salas',
        element: (
          <ProtectedRoute>
            <CreateSala />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/digitalizacion',
        element: (
          <ProtectedRoute>
            <Digitalizacion />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/bandeja/entrada/',
        element: (
          <ProtectedRoute>
            <Bandeja />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/salida/',
        element: (
          <ProtectedRoute>
            <BandejaSalida />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/oficios/',
        element: (
          <ProtectedRoute>
            <BandejaOficios />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/core/instituciones/',
        element: (
          <ProtectedRoute>
            <Institucion />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/core/instituciones/:institucionId/editar-institucion',
        element: (
          <ProtectedRoute>
            <EditInstitucion />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/instituciones/crear_institucion',
        element: (
          <ProtectedRoute>
            <CreateInstitucion />
          </ProtectedRoute>
        ),
      },
      {

        path: '/api/core/bloques',
        element: (
          <ProtectedRoute>
            <Bloque />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/core/bloques/add',
        element: (
          <ProtectedRoute>
            <CreateBloque />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/core/bloques/:bloqueId/editar-bloque',
        element: (
          <ProtectedRoute>
            <EditBloque />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/bandeja/historial',
        element: (
          <ProtectedRoute>
            <Carpeta />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/workflow/apelacion',
        element: (
          <ProtectedRoute>
            <Apelacion />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/bandeja/recepcion',
        element: (
          <ProtectedRoute>
            <RecepcionList />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/recepcion/anexos',
        element: (
          <ProtectedRoute>
            <Recepcion />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/asignados/',
        element: (
          <ProtectedRoute>
            <BandejaAsignados />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/expediente/',
        element: (
          <ProtectedRoute>
            <Asignado />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/expediente/detalle',
        element: (
          <ProtectedRoute>
            <DetalleExpediente />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/agregar-participante',
        element: (
          <ProtectedRoute>
            <AgregarParticipante />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/workflow/oficio/',
        element: (
          <ProtectedRoute>
            <RegistroOficios />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/documentoContenido',
        element: (
          <ProtectedRoute>
            <DigitalizacionOficios />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/expediente/agregarAcuerdo',
        element: (
          <ProtectedRoute>
            <CrearAcuerdo />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/acuerdo/acuerdoNotificacion',
        element: (
          <ProtectedRoute>
            <AcuerdoNotificacion />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/amparo',
        element: (
          <ProtectedRoute>
            <Amparo />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/bandeja/audiencias',
        element: (
          <ProtectedRoute>
            <BandejaAudienciasGenerales />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/registro',
        element: (
          <ProtectedRoute>
            <RegistrosAntiguos />
          </ProtectedRoute>
        )
      },

      {
        path: '/api/workflow/exhorto/edit',
        element: (
          <ProtectedRoute>
            <EditFormExhorto />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/workflow/exhorto/salida',
        element: (
          <ProtectedRoute>
            <FormularioExhortoSalida />
          </ProtectedRoute>
        ),
      },

      {
        path: '/api/bandeja/audiencias/crearAudiencias',
        element: (
          <ProtectedRoute>
            <FormularioAudiencia />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/bandeja/audiencias/vista',
        element: (
          <ProtectedRoute>
            <VistaAudienciaGeneral />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/librogobierno',
        element: (
          <ProtectedRoute>
            <LibroGobierno />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/archivoJudicial',
        element: (
          <ProtectedRoute>
            <ArchivoJudicial />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/notificaciones',
        element: (
          <ProtectedRoute>
            <Notificacion />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/listaestrado',
        element: (
          <ProtectedRoute>
            <ListaEstrado />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/sentencia/publica',
        element: (
          <ProtectedRoute>
            <SentenciaPublica />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/reprogramarAudiencias',
        element: (
          <ProtectedRoute>
            <ReprogramarAudiencia />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/transferencia',
        element: (
          <ProtectedRoute>
            <Transferencia />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/expediente/notificacionesAcuerdo',
        element: (
          <ProtectedRoute>
            <NotificacionesAcuerdoTable />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/core/calendarios',
        element: (
          <ProtectedRoute>
            <Calendarios />
          </ProtectedRoute>
        )
      },
      {

        path: '/api/core/conceptos',
        element: (
          <ProtectedRoute>
            <Concepto />
          </ProtectedRoute>
        )
      },
      {

        path: '/api/core/conceptos/crear_conceptos',
        element: (
          <ProtectedRoute>
            <FormConcepto />
          </ProtectedRoute>
        )
      },

      {

        path: '/api/core/conceptos/editar_concepto',
        element: (
          <ProtectedRoute>
            <EditConcepto />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/demanda/penal',
        element: (
          <ProtectedRoute>
            <FormDemandaPenal />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/create-demanda',
        element: (
          <ProtectedRoute>
            <FormDemandaPadre />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/reasignacionExpediente',
        element: (
          <ProtectedRoute>
            <ReasignacionExpediente />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/envios',
        element: (
          <ProtectedRoute>
            <BandejaEnvios />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/impresiones',
        element: (
          <ProtectedRoute>
            <Impresiones />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/generacionEtiquetas',
        element: (
          <ProtectedRoute>
            <Impresiones />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/devueltos',
        element: (
          <ProtectedRoute>
            <BandejaDevueltos />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/prorrogas',
        element: (
          <ProtectedRoute>
            <Prorrogas />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/reportes/index',
        element: (
          <ProtectedRoute>
            <Estadistica />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/migracion/expedientes',
        element: (
          <ProtectedRoute>
            <FormularioMigracion />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/migracion',
        element: (
          <ProtectedRoute>
            <BandejaMigracion />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/promocion/sinExpedientes',
        element: (
          <ProtectedRoute>
            <PromocionSinExpediente />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/workflow/bandeja/promociones/sinExpedientes',
        element: (
          <ProtectedRoute>
            <PromocionSinExpedienteTable />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/archivojudicial/bandeja/envio',
        element: (
          <ProtectedRoute>
            <ArchivoJudicialEnvios />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/archivojudicial/bandeja/recibidos',
        element: (
          <ProtectedRoute>
            <ArchivoJudicialRecibidos />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/archivojudicial/bandeja/solicitudes',
        element: (
          <ProtectedRoute>
            <ArchivoJudicialSolicitudes />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/archivojudicial/bandeja/historico',
        element: (
          <ProtectedRoute>
            <Historico />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/audiencias/asistencia',
        element: (
          <ProtectedRoute>
            <Asistencia />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/notificaciones/sala',
        element: (
          <ProtectedRoute>
            <NotificacionesSala />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/notificaciones/sala/crear',
        element: (
          <ProtectedRoute>
            <CrearNotificacionSala />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/bandeja/notificaciones/sala/detalle/:id',
        element: (
          <ProtectedRoute>
            <CrearNotificacionSala />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/central-comisarios/entrada',
        element: (
          <ProtectedRoute>
            <EntradaOficio />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/central-comisarios/oficios-asignados',
        element: (
          <ProtectedRoute>
            <OficiosAsignados />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/central-comisarios/oficios-enviados',
        element: (
          <ProtectedRoute>
            <OficiosEnviados />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/visitaduria/turnos',
        element: (
          <ProtectedRoute>
            <BandejaTurno />
          </ProtectedRoute>
        )
      },
      {
        path: '/api/visitaduria/acuerdos',
        element: (
          <ProtectedRoute>
            <Visitaduria />
          </ProtectedRoute>
        ),
      },
      {
        path: '/api/visitaduria/oficialias',
        element: (
          <ProtectedRoute>
            <BandejaOficialia />
          </ProtectedRoute>
        ),
      }
    ],
  },
]);
export default router;
