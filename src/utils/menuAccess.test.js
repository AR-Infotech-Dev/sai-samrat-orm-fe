import test from "node:test";
import assert from "node:assert/strict";
import { hasMenuAccess, filterMenuTree } from "./menuAccess.js";
import { buildMenuTree, moveMenu } from "./menuTree.js";
import {
  saveAuthSession,
  savePermissions,
  getStoredPermissions,
  getCurrentSession,
  clearAuthSession,
  saveMenuList,
  getStoredMenuList,
  hasStoredMenuList,
} from "../auth/utils/authStorage.js";

const values = new Map();
globalThis.localStorage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, String(value)),
  removeItem: (key) => values.delete(key),
};
globalThis.window = { dispatchEvent() {} };
globalThis.CustomEvent = class {
  constructor(type, options) {
    this.type = type;
    this.detail = options.detail;
  }
};
const rows = [
  { menu_id: 1, is_parent: true, parent_menu_id: null, menu_index: 1 },
  { menu_id: 2, parent_menu_id: 1, menu_index: 1, menu_link: "users" },
  { menu_id: 3, parent_menu_id: null, menu_index: 2, menu_link: "products" },
];

test("frontend applies parent and independent child permissions", () => {
  assert.deepEqual(
    filterMenuTree(buildMenuTree(rows), rows, { 2: { view: true } }),
    [],
  );
  const parent = filterMenuTree(buildMenuTree(rows), rows, {
    1: { view: true },
  });
  assert.equal(parent.length, 1);
  assert.deepEqual(parent[0].subMenu, []);
  assert.equal(
    hasMenuAccess(
      2,
      rows,
      { 1: { view: true }, 2: { view: true, edit: true } },
      "edit",
    ),
    true,
  );
});
test("drag movement updates canonical and legacy parent keys together", () => {
  const moved = moveMenu(rows, 3, 1, true).find((row) => row.menu_id === 3);
  assert.equal(moved.parent_menu_id, 1);
  assert.equal(moved.parent_id, 1);
  assert.equal(buildMenuTree([rows[0], moved])[0].subMenu[0].menu_id, 3);
});
test("permissions persist locally for repeated navigation without a request", () => {
  clearAuthSession();
  saveAuthSession({ user: { adminID: 17, roleID: 27, company_id: null } });
  savePermissions({ 1: { view: true, fields: [{ editable: true }] } });
  for (let index = 0; index < 10; index++) {
    assert.ok(getCurrentSession());
    assert.deepEqual(getStoredPermissions(), {
      1: { view: true, add: false, edit: false, delete: false },
    });
  }
});
test("a different role, user or company cannot reuse an older permission cache", () => {
  for (const user of [
    { adminID: 17, roleID: 1 },
    { adminID: 18, roleID: 27 },
    { adminID: 17, roleID: 27, company_id: 2 },
  ]) {
    clearAuthSession();
    saveAuthSession({ user: { adminID: 17, roleID: 27 } });
    savePermissions({ 1: { view: true } });
    saveAuthSession({ user });
    assert.deepEqual(getStoredPermissions(), {});
    assert.equal(getCurrentSession(), null);
  }
});
test("legacy user grants require a fresh role-permission login and logout clears cache", () => {
  clearAuthSession();
  saveAuthSession({ user: { adminID: 17, roleID: 27 } });
  localStorage.setItem("permissions", JSON.stringify({ 1: { view: true } }));
  assert.equal(getCurrentSession(), null);
  assert.deepEqual(getStoredPermissions(), {});
  savePermissions({ 1: { view: true } });
  saveMenuList(rows);
  assert.equal(getStoredMenuList()[0].subMenu[0].menu_id, 2);
  clearAuthSession();
  assert.equal(getCurrentSession(), null);
  assert.deepEqual(getStoredMenuList(), []);
});
test("an empty allowed menu list is cached so navigation does not keep refetching", () => {
  clearAuthSession();
  assert.equal(hasStoredMenuList(), false);
  saveMenuList([]);
  assert.equal(hasStoredMenuList(), true);
  assert.deepEqual(getStoredMenuList(), []);
  clearAuthSession();
  assert.equal(hasStoredMenuList(), false);
});
