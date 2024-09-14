import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import KeycloakConf from '../../api/keycloakConf';

// ICONOS
import HomeIcon from '@mui/icons-material/Home';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import InventoryIcon from '@mui/icons-material/Inventory';
import CachedIcon from '@mui/icons-material/Cached';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import PersonIcon from '@mui/icons-material/Person';
import PublicIcon from '@mui/icons-material/Public';
import TopicIcon from '@mui/icons-material/Topic';

const iconMapping = {
    core: <AutoStoriesIcon style={{ color: 'white' }} />,
    // juzgados: <AccountBalanceIcon style={{ color: 'white' }} />,
    // recursos: <InventoryIcon style={{ color: 'white' }} />,
    // materias: <AutoStoriesIcon style={{ color: 'white' }} />,
    // personas: <PersonIcon style={{ color: 'white' }} />,
    estados: <PublicIcon style={{ color: 'white' }} />,

};

const nameMapping = {
    core: 'Cátalgo',
    juzgados: 'Juzgados',
    demanda: 'Demandas',
    workflow: 'Registros',
};

export default function useMenuItems() {
    const [items, setItems] = useState([]);
    const [cargando, setCargando] = useState(false);
    const { getToken } = useContext(KeycloakConf);

    useEffect(() => {
        const fetchMenuItems = async () => {
            setCargando(true);
            try {
                const token = getToken();
                const response = await axios.get(`${process.env.REACT_APP_TRIALS_API_URL}/api/core/recursos`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const menuItems = response.data.items.map(section => ({
                    ...section,
                    displayName: nameMapping[section.name] || section.displayName || section.name,
                    icon: iconMapping[section.name] || <CachedIcon style={{ color: 'white' }} />,
                }));

                setItems(menuItems);
            } catch (error) {
                console.error('Error al obtener datos de ítems:', error);
            } finally {
                setCargando(false);
            }
        };

        fetchMenuItems();
    }, [getToken]);

    return { items, cargando };
}
