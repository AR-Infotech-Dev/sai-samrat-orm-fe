import test from "node:test";
import assert from "node:assert/strict";
import { buildMenuTree, moveMenu, menuPositions } from "./menuTree.js";
import { hasMenuAccess } from "./menuAccess.js";

const rows = [
  { menu_id: 1, is_parent: true, parent_menu_id: null, menu_index: 1 },
  { menu_id: 2, is_parent: true, parent_menu_id: 1, menu_index: 1 },
  {
    menu_id: 3,
    is_parent: false,
    parent_menu_id: 2,
    menu_index: 1,
    menu_link: "products",
  },
  {
    menu_id: 4,
    is_parent: false,
    parent_menu_id: null,
    menu_index: 2,
    menu_link: "users",
  },
];
test("drag into a parent, reorder siblings, and move out to root", () => {
  const nested = moveMenu(rows, 4, 2, true);
  assert.equal(nested.find((row) => row.menu_id === 4).parent_menu_id, 2);
  const sorted = moveMenu(nested, 4, 3);
  assert.deepEqual(
    buildMenuTree(sorted)[0].subMenu[0].subMenu.map((row) => row.menu_id),
    [4, 3],
  );
  const root = moveMenu(sorted, 4, 0, true);
  assert.equal(root.find((row) => row.menu_id === 4).parent_menu_id, null);
  assert.equal(
    buildMenuTree(root)[0].subMenu[0].subMenu[0].menu_link,
    "products",
  );
});
test("moving a parent preserves descendants and rejects circular destinations", () => {
  assert.equal(moveMenu(rows, 1, 2, true), rows);
  assert.equal(moveMenu(rows, 2, 3, true), rows);
  assert.equal(moveMenu(rows, 1, 1, true), rows);
  assert.equal(moveMenu(rows, 4, 999, true), rows);
  const moved = moveMenu(rows, 2, 0, true);
  assert.equal(
    buildMenuTree(moved).find((row) => row.menu_id === 2).subMenu[0].menu_id,
    3,
  );
});
test("nested API responses normalize to a stable tree", () => {
  const tree = buildMenuTree(rows);
  assert.deepEqual(buildMenuTree(tree), tree);
  assert.deepEqual(
    menuPositions(rows).map((row) => row.menu_index),
    [1, 1, 1, 2],
  );
});
test("frontend independently checks child view and all ancestors", () => {
  const grants = {
    1: { view: true },
    2: { view: true },
    3: { view: true },
    4: { view: true },
  };
  assert.equal(hasMenuAccess(3, rows, grants), true);
  assert.equal(
    hasMenuAccess(3, rows, { ...grants, 2: { view: false } }),
    false,
  );
  assert.equal(
    hasMenuAccess(3, rows, { ...grants, 3: { view: false } }),
    false,
  );
  assert.equal(hasMenuAccess(1, rows, { ...grants, 3: { view: false } }), true);
});
