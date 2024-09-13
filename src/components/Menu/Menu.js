import HomeIcon from '@mui/icons-material/Home';
import React, { useState } from 'react';
import { Drawer, List, ListItem, ListItemText, ListItemIcon, Toolbar, Divider } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import useMenuItems from '../../hooks/Menu/useMenuItems';

const drawerWidth = 240;

const Menu = () => {
  const { items, cargando } = useMenuItems();
  const location = useLocation();
  const [expandedSection, setExpandedSection] = useState(null);

  const handleSectionClick = (sectionName) => {
    setExpandedSection(sectionName === expandedSection ? null : sectionName);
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
        <ListItem button>
          <ListItemIcon>
            <HomeIcon style={{ color: 'white' }} />
          </ListItemIcon>
          <Link to="/home" style={{ color: 'white', textDecoration: 'none' }}>
            <ListItemText primary="Inicio" style={{ color: 'white' }} />
          </Link>
        </ListItem>

        {!cargando && items.length > 0 && items.map((section) => (
          <React.Fragment key={section.name}>
            <ListItem button onClick={() => handleSectionClick(section.name)}>
              <ListItemIcon>{section.icon}</ListItemIcon>
              <ListItemText primary={section.displayName || section.name} style={{ color: 'white' }} />
            </ListItem>
            {expandedSection === section.name && section.items.length > 0 && (
              <List component="div" disablePadding>
                {section.items.map((item) => (
                  <ListItem button key={item.name} component={Link} to={item.path}>
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.displayName || item.name} style={{ color: 'white' }} />
                  </ListItem>
                ))}
              </List>
            )}
          </React.Fragment>
        ))}
      </List>
      <Divider />
    </Drawer>
  );
};

export default Menu;
