import React, { useContext, useState } from 'react';
import { AppBar, Toolbar, Typography, IconButton, Box, Menu, MenuItem, Button } from '@mui/material';
import { styled } from '@mui/system';
import AccountCircle from '@mui/icons-material/AccountCircle';
import keycloakConf from '../../api/keycloakConf';
import PropTypes from 'prop-types';
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MailIcon from '@mui/icons-material/Mail';
import MenuIcon from '@mui/icons-material/Menu';
import { fetchPersonas } from '../../pages/Personas/PersonasService'
import MenuPJEP from '../Menu/Menu';

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: '#f5f5f5', 
  color: 'black',
  zIndex: 1201, 
  marginLeft: 240, 
 
}));

const Header = (props) => {
  const { getToken, logout } = useContext(keycloakConf); 
  
  const [anchorEl, setAnchorEl] = useState(null);
  
const drawerWidth = 240;
  const token = getToken();
  const userPayload = token ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(token.split('.')[1]), c => c.charCodeAt(0)))) : null;
  const firstName = userPayload ? userPayload.given_name : 'Nombre no disponible'; 
  const lastName = userPayload ? userPayload.family_name : 'Apellido no disponible';
  const userEmail = userPayload ? userPayload.email : 'Correo no disponible'; 
  const { window } = props;
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isClosing, setIsClosing] = React.useState(false);
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageable, setPageable] = useState([]);

  const handleDrawerClose = () => {
    setIsClosing(true);
    setMobileOpen(false);
  };

  const loadPersonas = async (query = "") => {
    const token = getToken(); 
    try {
      const data = await fetchPersonas(token, 10, 10, "", query);  // query es el término de búsqueda
      setPersonas(data.content);
    } catch (error) {
      console.error('Error cargando personas:', error);
    }
  };

  const handleDrawerTransitionEnd = () => {
    setIsClosing(false);
  };

  const handleDrawerToggle = () => {
    if (!isClosing) {
      setMobileOpen(!mobileOpen);
    }
  };

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
    loadPersonas('admin');

  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const drawer = (
    <MenuPJEP/>
  );
  // Remove this const when copying and pasting into your project.
  const container = window !== undefined ? () => window().document.body : undefined;
  return (
    <StyledAppBar position="fixed">
      <Drawer
            PaperProps={{
              style: {
                width: drawerWidth,
                backgroundColor: '#ebe6d6',
                color: '#636569',
              },
            }}
          container={container}
          variant="temporary"
          open={mobileOpen}
          onTransitionEnd={handleDrawerTransitionEnd}
          onClose={handleDrawerClose}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
            zIndex: 1300,
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
                    PaperProps={{
                      style: {
                        width: drawerWidth,
                        backgroundColor: '#ebe6d6',
                        color: '#636569',
                      },
                    }}
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      <Toolbar sx={{ color: '#fff', background: '#636569'}}>
      <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
        <Box sx={{ flexGrow: 1 }} />
        <Typography variant="h7">{firstName} {lastName}</Typography> 
        <IconButton edge="end" color="inherit" onClick={handleClick}>
          <AccountCircle />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
        >
          <MenuItem disabled>{userEmail}</MenuItem>
          <MenuItem disabled>{personas}</MenuItem>
          <MenuItem>
            <Button variant="outlined" sx={{ color: '#8c92bc', borderColor: '#8c92bc'}}className="button-save" onClick={() => { 
              logout(); 
              handleClose(); 
            }}>
              Cerrar sesión
            </Button>
          </MenuItem>
        </Menu>
      </Toolbar>
    </StyledAppBar>
  );
};

export default Header;
