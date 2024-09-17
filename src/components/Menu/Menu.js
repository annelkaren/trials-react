import HomeIcon from '@mui/icons-material/Home';
import React, { useState } from 'react';
import { Drawer, List, ListItemText, ListItemIcon, Toolbar, Divider, ListItemButton, Collapse, Box } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import useMenuItems from '../../hooks/Menu/useMenuItems';
import Progress from '../Progress/Progress';
const drawerWidth = 240;

const Menu = () => {
  const { items, cargando } = useMenuItems();
  const location = useLocation();
  const [expandedSection, setExpandedSection] = useState(null);
  const [selectedItem, setSelectedItem] = useState(location.pathname);

  const handleSectionClick = (sectionName) => {
    setExpandedSection(sectionName === expandedSection ? null : sectionName);
  };

  const handleItemClick = (path) => {
    setSelectedItem(path);
  };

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
      </List>

      {/* Menú dinámico con loader si está cargando */}
      {cargando ? (
        <Box
          sx={{
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Progress />
        </Box>
      ) : (
        <List>
          {items.length > 0 && items.map((section) => (
            <React.Fragment key={section.name}>
              <ListItemButton
                onClick={() => handleSectionClick(section.name)}
                sx={{
                  borderBottom: '1px solid #3c4a6b',
                  '&:hover': { backgroundColor: '#2f3a5d' },
                }}
              >
                <ListItemIcon>{section.icon}</ListItemIcon>
                <ListItemText primary={section.displayName || section.name} sx={{ color: 'white' }} />
                {expandedSection === section.name ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>

      
              <Collapse in={expandedSection === section.name} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {section.items.map((item) => (
                    <ListItemButton
                      key={item.name}
                      component={Link}
                      to={item.path}
                      selected={selectedItem === item.path}
                      onClick={() => handleItemClick(item.path)}
                      sx={{
                        pl: 4,
                        borderBottom: '1px solid #3c4a6b',
                        backgroundColor: selectedItem === item.path ? '#2f3a5d' : 'transparent',
                        '&:hover': { backgroundColor: '#2f3a5d' },
                      }}
                    >
                      <ListItemIcon>{item.icon}</ListItemIcon>
                      <ListItemText primary={item.displayName || item.name} sx={{ color: 'white' }} />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>
            </React.Fragment>
          ))}
        </List>
      )}
      <Divider />
    </Drawer>
  );
};

export default Menu;
