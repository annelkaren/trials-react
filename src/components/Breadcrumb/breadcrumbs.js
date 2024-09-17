import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import breadcrumbConfig from './breadcrumbConfig';
import { Breadcrumbs as MUIBreadcrumbs, Typography, Box } from '@mui/material';

const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter(x => x);

  const breadcrumbs = pathnames.map((_, index, arr) => {
    const path = `/${arr.slice(0, index + 1).join('/')}`;
    return {
      path,
      label: breadcrumbConfig[path] || path,
    };
  });

  if (location.pathname !== '/home') {
    breadcrumbs.unshift({ path: '/home', label: breadcrumbConfig['/home'] || 'Inicio' });
  }

  const filteredBreadcrumbs = breadcrumbs.filter(breadcrumb => breadcrumbConfig[breadcrumb.path]);

  return (
    <Box sx={{ mb: 1.5, borderBottom: '1px solid #e0e0e0', pb: 1 }}>
      <MUIBreadcrumbs aria-label="breadcrumb" separator=">">
        {filteredBreadcrumbs.map((breadcrumb, index) => (
          <React.Fragment key={index}>
            {index === filteredBreadcrumbs.length - 1 ? (
              <Typography color="textPrimary">{breadcrumb.label}</Typography>
            ) : (
              <Link to={breadcrumb.path}>{breadcrumb.label}</Link>
            )}
          </React.Fragment>
        ))}
      </MUIBreadcrumbs>
    </Box>
  );
};

export default Breadcrumbs;