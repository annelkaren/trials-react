import React, { useState } from 'react';

import { List, ListItemText, ListItemIcon, ListItemButton, Collapse, Box } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import useMenuItems from '../../hooks/Menu/useMenuItems';
import Progress from '../Progress/Progress';
import InicioMenuItem from './InicioMenuItem';
import logoPJ from '../../assets/images/logo.png';
import logoPJDorado from '../../assets/images/logo_dorado.png';

// ICONOS
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import MarkAsUnreadIcon from '@mui/icons-material/MarkAsUnread';
import DescriptionIcon from '@mui/icons-material/Description';
import CachedIcon from '@mui/icons-material/Cached';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import OutboxIcon from '@mui/icons-material/Outbox';

const iconMapping = {
  Cat\u00E1logo: <AutoStoriesIcon style={{ color: '#CDA052' }} />,
  Bandeja: <MarkAsUnreadIcon style={{ color: '#CDA052' }} />,
  Registro: <DescriptionIcon style={{ color: '#CDA052' }} />,
  "Libro de gobierno": <MenuBookIcon style={{ color: '#CDA052' }} />,
  Transferencia: <OutboxIcon style={{ color: '#CDA052' }} />
};

const Menu = () => {
  const { items, cargando } = useMenuItems();
  const location = useLocation();
  const [expandedSection, setExpandedSection] = useState(null);
  const [selectedItem, setSelectedItem] = useState(location.pathname);

  const handleSectionClick = (sectionName) => setExpandedSection(sectionName === expandedSection ? null : sectionName);

  const handleItemClick = (path) => setSelectedItem(path);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
        <img src={logoPJDorado} alt="Logo x" style={{ maxWidth: '80%', height: 'auto' }} />
      </Box>
      {/* <Toolbar /> */}
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <List sx={{ p: 0, m: 0 }}>
          <InicioMenuItem />
        </List>

        <Box className='menu-box' sx={{ flex: 1, overflowY: 'auto' }}>
          {cargando ? (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <Progress />
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {items.length > 0 && items.map((section) => (
                <React.Fragment key={section.name}>
                  <ListItemButton
                    onClick={() => handleSectionClick(section.name)}
                    sx={{
                      borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
                      color: 'inherit',
                      '&:hover': { backgroundColor: 'rgba(205, 160, 82, 0.1)', color: '#CDA052' },
                    }}
                  >
                    <ListItemIcon>{iconMapping[section.name] || <CachedIcon style={{ color: '#CDA052' }} />}</ListItemIcon>
                    <ListItemText primary={section.displayName || section.name} />
                    {expandedSection === section.name ? <ExpandLess sx={{ color: '#CDA052' }} /> : <ExpandMore sx={{ color: '#CDA052' }} />}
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
                            borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
                            color: 'inherit',
                            backgroundColor: selectedItem === item.path ? 'rgba(205, 160, 82, 0.15)' : 'transparent',
                            '&.Mui-selected': {
                              backgroundColor: 'rgba(205, 160, 82, 0.25)',
                              '&:hover': { backgroundColor: 'rgba(205, 160, 82, 0.35)' },
                            },
                            '&:hover': { backgroundColor: (theme) => theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.08)', color: '#CDA052' },
                          }}
                        >
                          <ListItemIcon sx={{ color: 'inherit' }}>{item.icon}</ListItemIcon>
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
