import { buildMenuTree } from "../../utils/menuTree";
import {
  hasMenuAccess,
  pickActionPermissions,
  filterMenuTree,
  getFullMenuPermissions,
  isSuperAdminUser,
} from "../../utils/menuAccess";
import {
  getStoredMenuList,
  getStoredPermissions,
  hasStoredMenuList,
} from "./authStorage";
import { getMenus, getPermissions } from "../data/auth.service";

let menuListRequest = null;
let menuListForbidden = false;

export const toBoolean = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  return ["1", "true", "yes", "y", "on"].includes(
    String(value || "").toLowerCase(),
  );
};

export const normalizePath = (value = "") => {
  const path = String(value || "").trim();
  if (!path) return "";
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  return withSlash.replace(/\/+$/, "") || "/";
};

export const getMenuId = (menu = {}) =>
  menu?.menu_id || menu?.menuID || menu?.menuId || menu?.id;
export const getMenuLabel = (menu = {}) =>
  menu?.menuName ||
  menu?.menu_name ||
  menu?.label ||
  menu?.module_name ||
  "Menu";
export const getMenuLink = (menu = {}) =>
  menu?.menuLink || menu?.menu_link || menu?.path || "";

const getMenuIcon = (menu = {}) =>
  menu?.iconName || menu?.icon_name || menu?.icon || "";

const getPermissionSource = (payload = {}) =>
  payload?.permissions ||
  payload?.data?.permissions ||
  payload?.data?.rows ||
  payload?.data?.result ||
  payload?.data?.list ||
  payload?.rows ||
  payload?.result ||
  payload?.list ||
  payload?.data ||
  payload;

export const flattenMenus = (menus = []) =>
  menus.flatMap((menu) => [
    menu,
    ...(menu?.subMenu || menu?.submenu || menu?.children || []).flatMap(
      (child) => flattenMenus([child]),
    ),
  ]);

export const findMenuByPath = (pathname, menus = getStoredMenuList()) => {
  const currentPath = normalizePath(pathname);
  return (
    flattenMenus(menus).find(
      (menu) => normalizePath(getMenuLink(menu)) === currentPath,
    ) || null
  );
};

export const hasMenuViewPermission = ({ menuId, pathname, user } = {}) => {
  if (isSuperAdminUser(user)) return true;
  const id = menuId || getMenuId(findMenuByPath(pathname));
  return hasMenuAccess(
    id,
    flattenMenus(buildMenuTree(getStoredMenuList())),
    getStoredPermissions(),
  );
};

export const getMenuPermission = (menuId) => {
  if (!menuId) return {};
  const permissions = getStoredPermissions();
  return permissions[String(menuId)] || permissions[menuId] || {};
};

export const hasMenuActionPermission = ({ menuId, action, user } = {}) => {
  if (!["view", "add", "edit", "delete"].includes(action)) return false;
  if (isSuperAdminUser(user)) return true;
  return hasMenuAccess(
    menuId,
    flattenMenus(buildMenuTree(getStoredMenuList())),
    getStoredPermissions(),
    action,
  );
};

export const getFirstAllowedPath = ({ user } = {}) => {
  const menus = flattenMenus(buildMenuTree(getStoredMenuList()));
  const first = menus.find(
    (menu) =>
      normalizePath(getMenuLink(menu)) &&
      hasMenuViewPermission({ menuId: getMenuId(menu), user }),
  );
  return first ? normalizePath(getMenuLink(first)) : "";
};

export const normalizePermissionMap = (payload = {}) => {
  const source = getPermissionSource(payload);

  if (Array.isArray(source)) {
    return source.reduce((accumulator, item) => {
      const menuId = item?.menu_id || item?.menuID || item?.menuId || item?.id;
      if (menuId)
        accumulator[String(menuId)] = pickActionPermissions({ [menuId]: item })[
          menuId
        ];
      return accumulator;
    }, {});
  }

  return pickActionPermissions(source);
};

export const buildMenusFromPermissions = (permissions = {}) => {
  const rows = Array.isArray(permissions)
    ? permissions.map((permission) => [undefined, permission])
    : Object.entries(permissions || {});

  return rows
    .map(([permissionKey, permission]) => {
      const menu =
        permission?.menu ||
        permission?.menuData ||
        permission?.menu_details ||
        permission;
      const menuId =
        getMenuId(menu) ||
        permission?.menu_id ||
        permission?.menuID ||
        permission?.menuId ||
        permissionKey;
      const menuLink =
        getMenuLink(menu) ||
        permission?.menu_link ||
        permission?.menuLink ||
        permission?.path;

      if (!menuId) return null;

      return {
        menu_id: menuId,
        menuName: getMenuLabel(menu),
        menu_link: menuLink,
        icon_name: getMenuIcon(menu),
        is_parent: menu?.is_parent,
        parent_menu_id: menu?.parent_menu_id || 0,
        subMenu: [],
      };
    })
    .filter(Boolean);
};

export const fetchUserPermissions = async (userId) => {
  if (!userId) return {};

  const res = await getPermissions(userId);

  if (!res?.success)
    throw new Error(res?.message || "Unable to load role permissions");
  return normalizePermissionMap(res);
};

const fetchBootstrapMenus = async () => {
  const res = await getMenus();
  if (res?.success || (res?.status !== 404 && res?.code !== 404)) {
    return res;
  }
};

export const fetchMenuList = async (msg, options = {}) => {
  const { fallbackPermissions, forceRefresh = false } = options;
  const storedMenus = getStoredMenuList();
  if (!forceRefresh && hasStoredMenuList()) return storedMenus;
  if (forceRefresh) menuListForbidden = false;
  if (menuListForbidden) return buildMenusFromPermissions(fallbackPermissions);

  if (menuListRequest) return menuListRequest;

  menuListRequest = (async () => {
    const res = await fetchBootstrapMenus();

    if (res?.success) return res.data || [];
    if (
      res?.type === "FORBIDDEN" ||
      res?.code === 2007 ||
      res?.status === 403
    ) {
      menuListForbidden = true;
    }
    return buildMenusFromPermissions(fallbackPermissions);
  })();

  try {
    return await menuListRequest;
  } finally {
    menuListRequest = null;
  }
};

export const canViewMenu = (
  menu = {},
  permissions = getStoredPermissions(),
  user = {},
  menus = getStoredMenuList(),
) => {
  const all = flattenMenus(buildMenuTree(menus));
  return hasMenuAccess(
    getMenuId(menu),
    all,
    isSuperAdminUser(user) ? getFullMenuPermissions(all) : permissions,
  );
};

export const buildAllowedMenuTree = (
  menus = [],
  permissions = getStoredPermissions(),
  user = {},
) => {
  const tree = buildMenuTree(menus);
  const all = flattenMenus(tree);
  return filterMenuTree(
    tree,
    all,
    isSuperAdminUser(user) ? getFullMenuPermissions(all) : permissions,
  );
};
