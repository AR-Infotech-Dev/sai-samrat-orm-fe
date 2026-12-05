import { useId } from "react";
import { NavLink } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import TopNavDropdown from "./top-nav/TopNavDropdown";
import { useTopNavigation } from "./top-nav/useTopNavigation";
import DynamicIcon from "./ui/DynamicIcon";

export default function TopNav({ onSelectModule, onClose }) {
  const id = useId().replace(/:/g, "");
  const navigation = useTopNavigation({
    onSelectModule,
    onClose,
  });
  const { items, loading, panels, navRef } = navigation;
  const panelId = (item) => `topnav-${id}-${item.id}`;
  return (
    <nav
      ref={navRef}
      aria-label="Main navigation"
      className="relative z-18 w-full shrink-0 px-2 py-1 sm:px-3"
    >
      <ul className="m-0 flex min-h-6 list-none flex-wrap items-center gap-x-0.5 gap-y-1 p-0">
        {loading && (
          <li className="px-2 text-[11px] text-slate-400">Loading menus...</li>
        )}
        {!loading && !items.length && (
          <li className="px-2 text-[11px] text-slate-400">No menu access</li>
        )}
        {!loading &&
          items.map((item) => {
            const parent = item.isParent || item.children.length > 0;
            const open = panels[0]?.item.id === item.id;
            const classes = `inline-flex h-6 max-w-full items-center justify-center gap-1 rounded border border-solid px-2 !text-[11px] !font-medium !leading-4 no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-orange-300 sm:px-2.5 ${
              item.active || open
                ? "border-orange-100 bg-orange-50 text-orange-700"
                : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`;
            return (
              <li key={item.id} className="min-w-0 max-w-full">
                {parent ? (
                  <button
                    type="button"
                    className={classes}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    aria-controls={open ? panelId(item) : undefined}
                    onClick={(event) =>
                      navigation.toggleMenu(item, 0, event.currentTarget)
                    }
                    onKeyDown={(event) =>
                      navigation.handleRootKeyDown(event, item)
                    }
                  >
                    <DynamicIcon
                      name={item.iconName}
                      size={13}
                      className="shrink-0 mr-0.5"
                    />
                    <span className="truncate">{item.label}</span>
                    <ChevronDown
                      size={12}
                      className={`shrink-0 transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                ) : (
                  <NavLink
                    to={item.path}
                    className={classes}
                    onClick={() => navigation.selectItem(item.path)}
                  >
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                )}
              </li>
            );
          })}
      </ul>
      {panels.map((panel, level) => (
        <TopNavDropdown
          key={panel.item.id}
          id={panelId(panel.item)}
          panel={panel}
          level={level}
          openChildId={panels[level + 1]?.item.id}
          registerPanel={navigation.registerPanel}
          onHover={navigation.hoverItem}
          onSelect={navigation.selectItem}
          onKeyDown={navigation.handlePanelKeyDown}
        />
      ))}
    </nav>
  );
}
