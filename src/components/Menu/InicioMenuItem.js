import HomeIcon from '@mui/icons-material/Home';
import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { Link } from 'react-router-dom';

const InicioMenuItem = () => {
  return (
    <Link to="/home" style={{ textDecoration: 'none' }}>
      <ListItemButton
        sx={{
          borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
          color: '#fff',
          '&:hover': { backgroundColor: 'rgba(205, 160, 82, 0.1)', color: '#CDA052 !important' },
        }}
      >
        <ListItemIcon sx={{
          color: '#CDA052',
          '&:hover': { color: '#fff' },
        }}>
          <HomeIcon />
        </ListItemIcon>
        <ListItemText primary="Inicio" sx={{ color: '#fff', '&:hover': { color: '#CDA052' }}} />
      </ListItemButton>
    </Link>
  );
};

export default InicioMenuItem;
