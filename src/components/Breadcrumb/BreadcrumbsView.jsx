import React from "react";
import { Link } from "react-router-dom";
import { Breadcrumbs as MUIBreadcrumbs, Typography, Box, Tooltip } from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import { useColorMode } from "../../shared/ThemeContext";

const containerSx = {
  mb: 1.5,
  borderBottom: "1px solid #e0e0e0",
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
  const { mode: colorMode } = useColorMode();

  const finalTitleColor = colorMode === "dark" ? "#ffffff" : "#333333";
  if (mode === "title") {
    const fallbackTitle = crumbs[crumbs.length - 1]?.label || "";
    const finalTitle = titleOverride || fallbackTitle;

    return (
      <Box className={className}>
        <h3 style={{ color: finalTitleColor }}>{finalTitle}</h3>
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
              style={{ textDecoration: "none", color: "#3E4068" }}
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
