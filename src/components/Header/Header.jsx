import { useContext, useEffect, useState } from 'react';
import axios from '@/api/axiosConfig';
import { AppBar, Toolbar, Typography, IconButton, Box, Menu, MenuItem, Button, Tooltip } from '@mui/material';
import { styled } from '@mui/system';
import AccountCircle from '@mui/icons-material/AccountCircle';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import keycloakConf from '@/api/keycloakConf';
import Drawer from '@mui/material/Drawer';
import MenuIcon from '@mui/icons-material/Menu';
import MenuPJEP from '../Menu/Menu';
import CambioPaswwordModal from '../Modal/CambioPasswordModal';
import { useColorMode } from '@/shared/ThemeContext';

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.palette.mode === 'light' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(62, 64, 104, 0.7)',
  color: theme.palette.mode === 'light' ? '#3E4068' : '#fff',
  zIndex: 1201,
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  [theme.breakpoints.up('sm')]: {
    width: `calc(100% - ${240}px)`,
    marginLeft: `${240}px`,
  },
}));

const Header = (props) => {
  const { getClaims, logout } = useContext(keycloakConf);
  const { mode, toggleColorMode } = useColorMode();

  const claims = getClaims?.();
  const firstName = claims?.given_name ?? 'Nombre no disponible';
  const lastName = claims?.family_name ?? 'Apellido no disponible';
  const userEmail = claims?.email ?? 'Correo no disponible';

  const [centroTrabajo, setCentroTrabajo] = useState("");
  const { window } = props;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [openModalPassword, setOpenModalPassword] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const drawerWidth = 240;

  useEffect(() => {
    if (sessionStorage.getItem("centroTrabajo") == null) {
      getCentrosDeTrabajo();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const getCentrosDeTrabajo = async () => {
    try {
      const response = await axios.get(import.meta.env.REACT_APP_TRIALS_API_URL + `/api/core/personas/centroTrabajo/login`);
      if (response.data.length !== 0) {
        const centroTrabajoTemp = response.data.data[0].nombre;
        sessionStorage.setItem("centroTrabajo", JSON.stringify(centroTrabajoTemp));
        setCentroTrabajo(centroTrabajoTemp);
      }

    } catch (error) {
      console.log("Error al obtener el centro de trabajo");
    }
  }

  const handleDrawerClose = () => {
    setIsClosing(true);
    setMobileOpen(false);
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
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const drawer = (
    <MenuPJEP />
  );
  // Remove this const when copying and pasting into your project.
  const container = window !== undefined ? () => window().document.body : undefined;
  return (<>
    <Drawer
      PaperProps={{
        style: {
          width: drawerWidth,
          backgroundColor: mode === 'light' ? '#ffffff' : '#1e1e1e', // Theme-aware
          color: mode === 'light' ? '#3E4068' : '#fff',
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
          backgroundColor: mode === 'light' ? '#ffffff' : '#1e1e1e',
          color: mode === 'light' ? '#3E4068' : '#fff',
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
    <StyledAppBar position="fixed">
      <Toolbar>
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

        <Tooltip title={`Cambiar a modo ${mode === 'light' ? 'oscuro' : 'claro'}`}>
          <IconButton onClick={toggleColorMode} color="inherit" sx={{ mr: 2 }}>
            {mode === 'dark' ? <LightModeIcon sx={{ color: '#CDA052' }} /> : <DarkModeIcon />}
          </IconButton>
        </Tooltip>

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
          <MenuItem disabled>{centroTrabajo}</MenuItem>
          <MenuItem>
            <Button variant="text" onClick={() => setOpenModalPassword(true)}>
              Cambiar contraseña
            </Button>
          </MenuItem>
          <MenuItem>
            <Button variant="outlined" sx={{ color: '#CDA052', borderColor: '#CDA052' }} className="button-save" onClick={() => {
              logout();
              handleClose();
              localStorage.clear();
            }}>
              Cerrar sesión
            </Button>
          </MenuItem>
        </Menu>
      </Toolbar>
    </StyledAppBar>
    <CambioPaswwordModal open={openModalPassword} onClose={() => setOpenModalPassword(false)} />
  </>

  );
};

export default Header;
