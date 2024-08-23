import { createBrowserRouter, redirect  } from 'react-router-dom';
import Layout from '../../layouts/Layout';
import Juzgados from '../../pages/Juzgados/Juzgados';
import Materias from '../../pages/Materias/Materias';
import Home from '../../pages/Home/Home';
import Personas from '../../pages/Personas/Personas'; 

//Formularios
import ProtectedRoute from './ProtectedRoute';
import CreateJuzgado from '../../pages/Juzgados/CRUD/CreateJuzgado';
import EditJuzgado from '../../pages/Juzgados/CRUD/EditJuzgado';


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
      {
        path: '/api/core/juzgados/crear_juzgado', 
        element: (
          <ProtectedRoute> 
            <CreateJuzgado/>
          </ProtectedRoute>
        ), 
      },
      {
        path: '/api/core/juzgados/editar_juzgado', // La ruta para editar un juzgado
        element: (
          <ProtectedRoute>
            <EditJuzgado />
          </ProtectedRoute>
        ),
      },
      
     
    ],
  },
]);
export default router;
