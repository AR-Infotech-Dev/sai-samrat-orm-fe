import {
  buildAllowedMenuTree,
  flattenMenus,
  getMenuId,
  getMenuLabel,
  getMenuLink,
  normalizePath,
} from "../../auth/utils/permissions";
import { isParentMenu } from "../../utils/menuTree";
export function buildTopNavItems(menus, permissions, user, pathname) {
  const currentPath = normalizePath(pathname);
  const tree = buildAllowedMenuTree(menus, permissions, user);
  const activePath = flattenMenus(tree)
    .filter((menu) => !isParentMenu(menu))
    .map((menu) => normalizePath(getMenuLink(menu)))
    .filter(
      (path) =>
        path &&
        (path === currentPath ||
          (path !== "/" && currentPath.startsWith(path + "/"))),
    )
    .sort((first, second) => second.length - first.length)[0];
  const convert = (rows) =>
    rows
      .map((menu) => {
        const children = convert(menu.subMenu || []);
        const path = isParentMenu(menu) ? "" : normalizePath(getMenuLink(menu));
        const active = Boolean(path && path === activePath);
        return {
          id: String(getMenuId(menu)),
          label: getMenuLabel(menu),
          path,
          iconName: menu.icon_name || menu.iconName,
          isParent: isParentMenu(menu),
          children,
          active: active || children.some((child) => child.active),
        };
      })
      .filter((item) => item.isParent || item.path || item.children.length);
  return convert(tree);
}
export function getDropdownPosition(anchor, panel, viewport, nested = false) {
  const margin = 8;
  let left = nested ? anchor.right + 4 : anchor.left;
  if (left + panel.width > viewport.width - margin)
    left = nested ? anchor.left - panel.width - 4 : anchor.right - panel.width;
  return {
    left: Math.max(
      margin,
      Math.min(left, viewport.width - panel.width - margin),
    ),
    top: Math.max(
      margin,
      Math.min(
        nested ? anchor.top - 4 : anchor.bottom + 4,
        viewport.height - panel.height - margin,
      ),
    ),
  };
}
