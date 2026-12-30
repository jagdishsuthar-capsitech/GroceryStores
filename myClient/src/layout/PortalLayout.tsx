import { useState } from "react";
import { Button } from "antd";
import { MenuOutlined } from "@ant-design/icons";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/common/Sidebar";
import type { Role } from "../types/common.types";

const currentYear = new Date().getFullYear();

export default function PortalLayout({ role }: { role: Role }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar
        role={role}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <main className="app-main">
        <div className="mobile-topbar">
          <Button
            type="text"
            aria-label="Open navigation"
            icon={<MenuOutlined />}
            onClick={() => setMobileOpen(true)}
            className="mobile-menu-button"
          />
          <div className="mobile-brand">
            <img src="/groceryappy-logo.svg" alt="" />
            <span>GroceryAppy</span>
          </div>
          <span className="mobile-role-label">{role === "StoreOwner" ? "Store Owner" : role}</span>
        </div>
        <div className="app-scroll-area">
          <div className="app-content">
            <Outlet />
          </div>
          <footer className="app-footer">
            <span>© {currentYear} GroceryAppy</span>
            <span>Fresh stock. Clear control.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
