import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "@components/Sidebar";
import TopBar from "@components/TopBar";
import AppShell from "@components/layout/AppShell";
import { useAuth } from "@auth/components/AuthProvider";
import TopNav from "@/components/TopNav";

function AppLayout() {
  const { logout } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSidebarCollapsed(true);
  }, [location.pathname]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <AppShell
      showSidebar={false}
      isSidebarCollapsed={isSidebarCollapsed}
      topbar={
        <>
          <TopBar
            onLogout={logout}
            showMenuButton={false}
            onMenuToggle={() => setIsMobileMenuOpen((current) => !current)}
            isMenuOpen={isMobileMenuOpen}
          >
            <TopNav onSelectModule={() => setIsMobileMenuOpen(false)} />
          </TopBar>
        </>
      }
    >
      <Outlet />
    </AppShell>
  );
}

export default AppLayout;
