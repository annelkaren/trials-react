import HomeIcon from '@mui/icons-material/Home';
import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';

const InicioMenuItem = () => {
  return (
    <ListItemButton
      sx={{
        borderBottom: '1px solid #3c4a6b',
        '&:hover': { backgroundColor: '#2f3a5d' },
      }}
    >
      <ListItemIcon>
        <HomeIcon style={{ color: 'white' }} />
      </ListItemIcon>
      <ListItemText primary="Inicio" sx={{ color: 'white' }} />
    </ListItemButton>
  );
};

export default InicioMenuItem;
