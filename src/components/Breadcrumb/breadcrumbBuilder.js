import breadcrumbConfig from "./breadcrumbConfig";
import { applyBreadcrumbRules, NON_LINK_PATHS } from "./breadcrumbRules";

const ROOT_PATH = "/";

const normalizePathname = (pathname) => {
  if (!pathname) return ROOT_PATH;
  if (pathname === ROOT_PATH) return ROOT_PATH;
  return pathname.replace(/\/+$/, "") || ROOT_PATH;
};

const buildBaseCrumbs = (pathname) => {
  const crumbs = [{ path: ROOT_PATH, label: breadcrumbConfig[ROOT_PATH] || "Inicio", disableLink: false }];

  if (pathname === ROOT_PATH || pathname === "/home") {
    return crumbs;
  }

  const segments = pathname.split("/").filter(Boolean);
  let currentPath = "";

  segments.forEach((segment) => {
    currentPath += `/${segment}`;
    const label = breadcrumbConfig[currentPath];
    if (label) {
      crumbs.push({ path: currentPath, label, disableLink: false });
    }
  });

  return crumbs;
};

const findMenuSection = (items, pathname) => {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  const menuItem = items.find((item) => {
    if (!Array.isArray(item?.items)) {
      return false;
    }

    return item.items.some((subItem) => {
      const subPath = subItem?.path;
      if (!subPath) return false;
      return pathname === subPath || pathname.startsWith(`${subPath}/`) || pathname.includes(subPath);
    });
  });

  if (!menuItem?.displayName) {
    return null;
  }

  return {
    path: menuItem.path || `menu-${menuItem.displayName}`,
    label: menuItem.displayName,
    disableLink: true,
  };
};

const dedupeCrumbs = (crumbs) => {
  const seen = new Set();
  const output = [];

  crumbs.forEach((crumb) => {
    const key = `${crumb.path}::${crumb.label}`;
    if (!seen.has(key)) {
      seen.add(key);
      output.push(crumb);
    }
  });

  return output;
};

export function buildBreadcrumbModel({ pathname, items, context }) {
  const normalizedPath = normalizePathname(pathname);
  const baseCrumbs = buildBaseCrumbs(normalizedPath);

  const menuSection = findMenuSection(items, normalizedPath);
  const withMenu = menuSection
    ? [baseCrumbs[0], menuSection, ...baseCrumbs.slice(1)]
    : baseCrumbs;

  const { crumbs: ruleCrumbs, showTooltip } = applyBreadcrumbRules({
    pathname: normalizedPath,
    crumbs: withMenu,
    context,
  });

  const dedupedCrumbs = dedupeCrumbs(ruleCrumbs).map((crumb) => ({
    ...crumb,
    disableLink: crumb.disableLink || NON_LINK_PATHS.has(crumb.path),
  }));

  return {
    crumbs: dedupedCrumbs,
    showTooltip,
  };
}

