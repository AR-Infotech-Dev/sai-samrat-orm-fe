import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@auth/components/AuthProvider";
import {
  getStoredMenuList,
  getStoredPermissions,
  hasStoredMenuList,
} from "@auth/utils/authStorage";
import { buildTopNavItems, getDropdownPosition } from "./topNav.utils";
export function useTopNavigation({ onSelectModule, onClose } = {}) {
  const { authSession } = useAuth();
  const { pathname } = useLocation();
  const navRef = useRef(null);
  const panelRefs = useRef([]);
  const focusFrame = useRef(null);
  const [menus, setMenus] = useState(() => getStoredMenuList());
  const [loading, setLoading] = useState(() => !hasStoredMenuList());
  const [panels, setPanels] = useState([]);
  const permissions = useMemo(() => getStoredPermissions(), [authSession]);
  const items = useMemo(
    () => buildTopNavItems(menus, permissions, authSession?.user, pathname),
    [menus, permissions, authSession?.user, pathname],
  );
  const closeMenus = useCallback((restoreFocus = false) => {
    if (restoreFocus && panelRefs.current[0]?.element)
      panelRefs.current[0].anchor?.focus();
    setPanels([]);
  }, []);
  useEffect(() => {
    const sync = (event) => {
      setMenus(event?.detail || getStoredMenuList());
      setLoading(false);
      setPanels([]);
    };
    if (hasStoredMenuList()) sync();
    window.addEventListener("crm:menus-updated", sync);
    return () => window.removeEventListener("crm:menus-updated", sync);
  }, []);
  useEffect(() => {
    closeMenus();
  }, [pathname, authSession, closeMenus]);
  useEffect(() => {
    const outside = (event) => {
      if (
        navRef.current?.contains(event.target) ||
        panelRefs.current.some((panel) =>
          panel?.element?.contains(event.target),
        )
      )
        return;
      closeMenus();
    };
    const escape = (event) => {
      if (event.key === "Escape") closeMenus(true);
    };
    const reposition = (event) => {
      if (
        panelRefs.current.some((panel) =>
          panel?.element?.contains(event.target),
        )
      )
        return;
      closeMenus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
      if (focusFrame.current !== null) cancelAnimationFrame(focusFrame.current);
    };
  }, [closeMenus]);
  const panelPath = panels.map((panel) => panel.item.id).join("/");
  useLayoutEffect(() => {
    if (!panels.length) return;
    const positioned = panels.map((panel, level) => {
      const element = panelRefs.current[level]?.element;
      if (!element) return panel;
      const position = getDropdownPosition(
        panel.anchor.getBoundingClientRect(),
        element.getBoundingClientRect(),
        {
          width: window.innerWidth,
          height: window.innerHeight,
        },
        level > 0,
      );
      return {
        ...panel,
        position,
        focus: false,
      };
    });
    setPanels(positioned);
    const target = panels.findIndex((panel) => panel.focus);
    if (target !== -1) {
      focusFrame.current = requestAnimationFrame(() => {
        const entries =
          panelRefs.current[target]?.element?.querySelectorAll(
            '[role="menuitem"]',
          );
        entries?.[
          panels[target].focus === "last" ? entries.length - 1 : 0
        ]?.focus();
      });
    }
  }, [panelPath]);
  const openMenu = (item, level, anchor, focus = false) => {
    setPanels((current) => [
      ...current.slice(0, level),
      {
        item,
        anchor,
        focus,
        position: null,
      },
    ]);
  };
  const toggleMenu = (item, level, anchor) => {
    if (panels[level]?.item.id === item.id)
      setPanels((current) => current.slice(0, level));
    else openMenu(item, level, anchor);
  };
  const hoverItem = (item, level, anchor) => {
    if (item.isParent || item.children.length) {
      if (panels[level]?.item.id !== item.id) openMenu(item, level, anchor);
    } else setPanels((current) => current.slice(0, level));
  };
  const selectItem = (path) => {
    closeMenus();
    onSelectModule?.(path);
    onClose?.();
  };
  const registerPanel = (level, element, anchor) => {
    panelRefs.current[level] = {
      element,
      anchor,
    };
  };
  const handleRootKeyDown = (event, item) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openMenu(
        item,
        0,
        event.currentTarget,
        event.key === "ArrowUp" ? "last" : "first",
      );
    }
  };
  const handlePanelKeyDown = (event, level) => {
    const entries = [
      ...event.currentTarget.querySelectorAll('[role="menuitem"]'),
    ];
    const index = entries.indexOf(document.activeElement);
    let next;
    if (event.key === "ArrowDown") next = (index + 1) % entries.length;
    if (event.key === "ArrowUp")
      next = (index - 1 + entries.length) % entries.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = entries.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      entries[next]?.focus();
    }
    if (event.key === "ArrowRight" && index >= 0) {
      const item = panels[level].item.children[index];
      if (item?.isParent || item?.children.length) {
        event.preventDefault();
        openMenu(item, level + 1, entries[index], "first");
      }
    }
    if (event.key === "ArrowLeft" && level > 0) {
      event.preventDefault();
      panels[level].anchor.focus();
      setPanels((current) => current.slice(0, level));
    }
  };
  return {
    items,
    loading,
    panels,
    navRef,
    openMenu,
    toggleMenu,
    hoverItem,
    selectItem,
    registerPanel,
    handleRootKeyDown,
    handlePanelKeyDown,
  };
}
