import {useContext, useEffect, useState} from 'react';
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

const iconMapping = {
// Para agregar un nuevo ítem al mapeo de iconos, asegúrate de que el "name" del ítem en la petición sea el mismo que el utilizado en el mapeo. De lo contrario, no se podrá mostrar el icono correspondiente.
// Ejemplo: "name": "juzgados"  =  juzgados
    home: <HomeIcon style={{color: 'white'}}/>,
    juzgados: <AccountBalanceIcon style={{color: 'white'}}/>,
    recursos: <InventoryIcon style={{color: 'white'}}/>,
    materias: <AutoStoriesIcon style={{color: 'white'}}/>,
    personas: <PersonIcon style={{color: 'white'}}/>,
    estados: <PublicIcon style={{color: 'white'}}/>,
};

export default function useMenuItems() {
    const [items, setItems] = useState([]);
    const [cargando, setCargando] = useState(false);
    const {getToken} = useContext(KeycloakConf);

    useEffect(() => {
        const fetchMenuItems = async () => {
            setCargando(true);
            try {
                const token = getToken();
                const response = await axios.get(process.env.REACT_APP_TRIALS_API_URL + '/rest/api/core/recursos', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const extractedItems = response.data.items[0].items;

                // Asignar iconos a los items
                const itemsWithIcons = extractedItems.map(item => ({
                    ...item,
                    icon: iconMapping[item.name] || <CachedIcon style={{color: 'white'}}/> // Icono por defecto si no se encuentra en el mapeo
                }));

                setItems(itemsWithIcons);
            } catch (error) {
                console.error('Error al obtener datos de items:', error);
            } finally {
                setCargando(false);
            }
        };

        fetchMenuItems();
    }, [getToken]);

    return {items, cargando};
}

