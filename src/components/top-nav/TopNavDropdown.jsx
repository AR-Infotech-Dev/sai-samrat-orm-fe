import { createPortal } from "react-dom";
import { NavLink } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import DynamicIcon from "../ui/DynamicIcon";
export default function TopNavDropdown({
  panel,
  level,
  openChildId,
  registerPanel,
  onHover,
  onSelect,
  onKeyDown,
  id,
}) {
  return createPortal(
    <div
      id={id}
      ref={(element) => registerPanel(level, element, panel.anchor)}
      role="menu"
      aria-label={panel.item.label}
      onKeyDown={(event) => onKeyDown(event, level)}
      className={`fixed z-[90] min-w-44 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain rounded-md border border-slate-200 bg-white p-1 shadow-lg shadow-slate-900/10 ${
        panel.position ? "visible" : "invisible"
      }`}
      style={{
        left: panel.position?.left || 0,
        top: panel.position?.top || 0,
        maxHeight: "calc(100dvh - 1rem)",
      }}
    >
      {panel.item.children.length ? (
        panel.item.children.map((item) => {
          const parent = item.isParent || item.children.length > 0;
          const classes = `flex min-h-7 w-full items-center gap-2 rounded px-2 py-1.5 text-left !text-[11px] !font-medium !leading-4 no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-300 ${
            item.active || openChildId === item.id
              ? "bg-orange-50 text-orange-700"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`;
          const content = (
            <>
              <DynamicIcon
                name={item.iconName}
                size={13}
                className="shrink-0"
              />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {parent && (
                <ChevronRight
                  size={12}
                  className="ml-3 shrink-0 text-slate-400"
                />
              )}
            </>
          );
          return parent ? (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={openChildId === item.id}
              className={classes}
              onClick={(event) => onHover(item, level + 1, event.currentTarget)}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch")
                  onHover(item, level + 1, event.currentTarget);
              }}
            >
              {content}
            </button>
          ) : (
            <NavLink
              key={item.id}
              role="menuitem"
              to={item.path}
              className={classes}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch")
                  onHover(item, level + 1, event.currentTarget);
              }}
              onClick={() => onSelect(item.path)}
            >
              {content}
            </NavLink>
          );
        })
      ) : (
        <p className="px-2 py-2 text-[11px] text-slate-400">No menu access</p>
      )}
    </div>,
    document.body,
  );
}
