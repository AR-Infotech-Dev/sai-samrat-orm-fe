import LinearProgress from "../ui/LinearProgress";

function AppShell({
  topbar,
  sidebar,
  toolbar,
  children,
  overlay,
  isSidebarCollapsed = false,
  showSidebar = true,
}) {
  return (
    <div className="app-shell">
      <LinearProgress />
      <div
        className={`app-frame ${showSidebar ? (isSidebarCollapsed ? "sidebar-collapsed" : "") : "!grid-cols-1"}`}
      >
        {showSidebar && sidebar}
        <div className="main-frame">
          {topbar}
          <main className="content-area">
            {toolbar}
            {children}
          </main>
        </div>
        {overlay}
      </div>
    </div>
  );
}

export default AppShell;
