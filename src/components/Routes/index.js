import { createBrowserRouter, redirect  } from 'react-router-dom';
import Layout from '../../layouts/Layout';
import Juzgados from '../../pages/Juzgados/Juzgados';
import Materias from '../../pages/Materias/Materias';
// import Oficialias from '../../pages/Oficilias/Oficialias'
// import TipoPartes from '../../pages/TipoPartes/TipoPartes';
import Home from '../../pages/Home/Home';
import Personas from '../../pages/Personas/Personas';
// import Domicilios from '../../pages/Domicilios/Domicilios';

//Formularios
// import FormJuzgado from '../../pages/Juzgados/CRUD/Formulario/FormJuzgado';
import ProtectedRoute from './ProtectedRoute';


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
        path: '/api/core/recursos', // Ruta para recursos 
        element:<Home />, 
      },
      {
        path: '/api/core/personas', // Ruta para juzgados
        element: (
          <ProtectedRoute> 
            <Personas />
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
     
    ],
  },
]);
export default router;
