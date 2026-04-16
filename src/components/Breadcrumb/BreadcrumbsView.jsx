import React from "react";
import { Link } from "react-router-dom";
import { Breadcrumbs as MUIBreadcrumbs, Typography, Box, Tooltip } from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";

const containerSx = {
  mb: 1.5,
  borderBottom: "1px solid",
  borderColor: "divider",
  pb: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
};

export default function BreadcrumbsView({
  crumbs,
  mode,
  titleOverride,
  className,
  showTooltip,
  tooltipTitle,
}) {
  if (mode === "title") {
    const fallbackTitle = crumbs[crumbs.length - 1]?.label || "";
    const finalTitle = titleOverride || fallbackTitle;

    return (
      <Box className={className}>
        <Typography variant="h6" component="h3">{finalTitle}</Typography>
      </Box>
    );
  }

  return (
    <Box className={className} sx={containerSx}>
      <MUIBreadcrumbs aria-label="breadcrumb" separator="/">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          const shouldRenderText = isLast || crumb.disableLink;

          if (shouldRenderText) {
            return <Typography key={`${crumb.path}-${crumb.label}-${index}`}>{crumb.label}</Typography>;
          }

          return (
            <Link
              key={`${crumb.path}-${crumb.label}-${index}`}
              style={{ textDecoration: "none", color: "var(--primary-dark)" }}
              to={crumb.path}
            >
              {crumb.label}
            </Link>
          );
        })}
      </MUIBreadcrumbs>

      {showTooltip && tooltipTitle && (
        <Tooltip title={tooltipTitle}>
          <InfoIcon color="action" />
        </Tooltip>
      )}
    </Box>
  );
}
