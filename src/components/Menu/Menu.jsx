import React, { useState } from 'react';

import { List, ListItemText, ListItemIcon, ListItemButton, Collapse, Box } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import useMenuItems from '@/hooks/Menu/useMenuItems';
import Progress from '../Progress/Progress';
import InicioMenuItem from './InicioMenuItem';
import logoPJ from '@/assets/images/logo.png';
import logoPJDorado from '@/assets/images/logo_dorado.png';

// ICONOS
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import MarkAsUnreadIcon from '@mui/icons-material/MarkAsUnread';
import DescriptionIcon from '@mui/icons-material/Description';
import CachedIcon from '@mui/icons-material/Cached';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import OutboxIcon from '@mui/icons-material/Outbox';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import GradingIcon from '@mui/icons-material/Grading';
import { useTheme } from '@mui/material/styles';
import { useColorMode } from "@/shared/ThemeContext";

const Menu = () => {
  const { items, cargando } = useMenuItems();
  const location = useLocation();
  const [expandedSection, setExpandedSection] = useState(null);
  const [selectedItem, setSelectedItem] = useState(location.pathname);
  const { mode } = useColorMode();
  const theme = useTheme();

  const iconMapping = {
    Cat\u00E1logo: <AutoStoriesIcon sx={{ color: theme.palette.primary.main }} />,
    Bandeja: <MarkAsUnreadIcon sx={{ color: theme.palette.primary.main }} />,
    Registro: <DescriptionIcon sx={{ color: theme.palette.primary.main }} />,
    "Libro de gobierno": <MenuBookIcon sx={{ color: theme.palette.primary.main }} />,
    Transferencia: <OutboxIcon sx={{ color: theme.palette.primary.main }} />,
    "Central de Comisarios": <BusinessCenterIcon sx={{ color: theme.palette.primary.main }} />,
    Visitadur\u00EDa: <GradingIcon sx={{ color: theme.palette.primary.main }} />,
  };

  const handleSectionClick = (sectionName) => setExpandedSection(sectionName === expandedSection ? null : sectionName);
  const handleItemClick = (path) => setSelectedItem(path);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
        <img src={mode === 'light' ? logoPJDorado : logoPJ} alt="Logo" style={{ maxWidth: '80%', height: 'auto' }} />
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <List sx={{ p: 0, m: 0 }}>
          <InicioMenuItem />
        </List>

        <Box className='menu-box' sx={{ flex: 1, overflowY: 'auto' }}>
          {cargando ? (
            <Box sx={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Progress />
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {items.length > 0 && items.map((section) => (
                <React.Fragment key={section.name}>
                  <ListItemButton
                    onClick={() => handleSectionClick(section.name)}
                    sx={{
                      borderBottom: `1px solid ${theme.palette.divider}`,
                      color: theme.palette.text.primary,
                      '&:hover': {
                        backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.08)',
                        '& .MuiListItemIcon-root, & .MuiListItemText-primary': {
                          color: theme.palette.primary.main
                        }
                      },
                    }}
                  >
                    <ListItemIcon sx={{ color: theme.palette.primary.main }}>
                      {iconMapping[section.name] || <CachedIcon />}
                    </ListItemIcon>
                    <ListItemText primary={section.displayName || section.name} primaryTypographyProps={{ fontWeight: 600 }} />
                    {expandedSection === section.name ?
                      <ExpandLess sx={{ color: theme.palette.primary.main }} /> :
                      <ExpandMore sx={{ color: theme.palette.text.secondary }} />
                    }
                  </ListItemButton>
                  <Collapse in={expandedSection === section.name} timeout="auto" unmountOnExit>
                    <List component="div" disablePadding sx={{ p: 0 }}>
                      {section.items.map((item) => (
                        <ListItemButton
                          key={item.name}
                          component={Link}
                          to={item.path}
                          selected={selectedItem === item.path}
                          onClick={() => handleItemClick(item.path)}
                          sx={{
                            pl: 4,
                            borderBottom: `1px solid ${theme.palette.divider}`,
                            color: theme.palette.text.secondary,
                            '&.Mui-selected': {
                              backgroundColor: mode === 'light' ? 'rgba(205, 160, 82, 0.15)' : 'rgba(205, 160, 82, 0.25)',
                              color: theme.palette.primary.main,
                              '& .MuiListItemIcon-root': { color: theme.palette.primary.main },
                              '& .MuiListItemText-primary': { fontWeight: 700, color: theme.palette.primary.main },
                            },
                            '&:hover': {
                              backgroundColor: mode === 'light' ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.08)',
                              color: theme.palette.primary.main,
                              '& .MuiListItemIcon-root': { color: theme.palette.primary.main },
                            },
                          }}
                        >
                          <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>{item.icon}</ListItemIcon>
                          <ListItemText primary={item.displayName || item.name} />
                        </ListItemButton>
                      ))}
                    </List>
                  </Collapse>
                </React.Fragment>
              ))}
            </List>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Menu;
