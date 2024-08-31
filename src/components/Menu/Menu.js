
import React from 'react';
import { Drawer, List, ListItem, ListItemText, ListItemIcon, Toolbar, Divider } from '@mui/material';
import { Link } from 'react-router-dom';
import useMenuItems from '../../hooks/Menu/useMenuItems';
import HomeIcon from '@mui/icons-material/Home';

const drawerWidth = 240;

const Menu = () => {
  const { items, cargando } = useMenuItems();

  return (
    <Drawer
      variant="permanent"
      anchor="left"
      PaperProps={{
        style: {
          width: drawerWidth,
          backgroundColor: '#202a45',
          color: 'white',
        },
      }}
    >
      <Toolbar />
      <Divider />
      <List>
        <ListItem button>
          <ListItemIcon>
            <HomeIcon style={{ color: 'white' }} />
          </ListItemIcon>
          <Link to="/home" style={{ color: 'white', textDecoration: 'none' }}>
            <ListItemText primary="Inicio" style={{ color: 'white' }} />
          </Link>
        </ListItem>
        {!cargando && items.length > 0 && items.map((item) => (
          <Link to={item.path} style={{ color: 'white', textDecoration: 'none' }}>
            <ListItem button key={item.name}>
              <ListItemIcon>
                {item.icon}
              </ListItemIcon>

              <ListItemText primary={item.displayName || item.name} style={{ color: 'white' }} />

            </ListItem>
          </Link>
        ))}
      </List>
      <Divider />
    </Drawer>
  );
};

export default Menu;

