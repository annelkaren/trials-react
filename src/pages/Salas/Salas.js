import React, { useEffect, useState, useContext } from 'react';
import SalaTable from './CRUD/SalaTable';
import { fetchSalas, deleteSalas } from './SalasService';
import KeycloakConf from '../../api/keycloakConf';
import { Box } from '@mui/material';
import SweetAlert from '../../components/Alert/SweetAlertDelete/SweetAlertDelete';
import ButtonAdd from '../../components/Button/ButtonAdd';
import RefreshButton from '../../components/Button/RefreshButton';
import { Link, useNavigate } from 'react-router-dom';

const Salas = () => {
    const [salas, setSalas] = useState([]);
    const [loading, setLoading] = useState(true);
    const { getToken } = useContext(KeycloakConf);
    const navigate = useNavigate();
    const loadSalas = async () => {
        setLoading(true);
        const token = getToken();

        try {
          const salasData = await fetchSalas(token);
          setSalas(salasData);
        } catch (error) {
        console.log(error);
        
          console.error('Error cargando salas:', error);
        } finally {
          setLoading(false);
        }
      };

    useEffect(() => {
        loadSalas();
      }, [getToken]);

    const handleDeleteSalas = async (id, itemName) => {
        const confirmed = await SweetAlert.confirmDeletion(itemName);
        if (confirmed) {
            const token = getToken();
            try {
              await deleteSalas(token, id);
              setSalas(salas.filter(sala => sala.id !== id));
              SweetAlert.showSuccess(itemName);
            } catch (error) {
              console.error('Error:', error);
              SweetAlert.showError(itemName);
            }
          } else {
            SweetAlert.showError(itemName);
          }
    };

    const handleRefresh = (item) => {
        loadSalas();
    };

    const handleEditSalas= (sala) => {
        navigate('/api/core/salas/editar_salas', { state: { sala } });
    };

    return (
        <>
            <h1>Salas</h1>
            <Box mb={2} display="flex">
            <RefreshButton onClick={handleRefresh} />
            &nbsp;
            <Link to="/api/core/salas/crear_salas">
            <ButtonAdd ariaLabel="añadir nueva sala" />
            </Link>
            </Box>
            <Box>
                { loading  ? <p>Cargando ...</p> : (
                    <SalaTable
                        salas= {salas}
                        onDelete={handleDeleteSalas}
                        onEdit={handleEditSalas}

                    />
                )}
            </Box>
        </>
        );
};

export default Salas;