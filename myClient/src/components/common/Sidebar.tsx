import { Avatar, Button, Drawer } from "antd";
import {
  AppstoreOutlined,
  DashboardOutlined,
  InboxOutlined,
  LogoutOutlined,
  ShopOutlined,
  ShoppingOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../../features/auth/AuthContext";
import type { Role } from "../../types/common.types";

type NavigationItem = {
  label: string;
  path: string;
  icon: ReactNode;
  disabled?: boolean;
};

interface SidebarProps {
  role: Role;
  mobileOpen: boolean;
  onClose: () => void;
}

const navigation: Record<Role, NavigationItem[]> = {
  Admin: [
    { label: "Dashboard", path: "/admin/dashboard", icon: <DashboardOutlined /> },
    { label: "Store Owners", path: "/users", icon: <TeamOutlined /> },
    { label: "Stores", path: "/stores", icon: <ShopOutlined /> },
    { label: "Global Products", path: "/products", icon: <AppstoreOutlined /> },
    { label: "Orders", path: "/orders", icon: <InboxOutlined /> },
  ],
  StoreOwner: [
    { label: "Dashboard", path: "/store-owner/dashboard", icon: <DashboardOutlined /> },
    { label: "My Stores", path: "/store-owner/stores", icon: <ShopOutlined /> },
    { label: "Inventory", path: "/store-owner/inventory", icon: <InboxOutlined /> },
  ],
  Customer: [
    { label: "Dashboard", path: "/customer/dashboard", icon: <DashboardOutlined /> },
    { label: "Shop Groceries", path: "/customer/shopping", icon: <ShoppingOutlined /> },
    { label: "My Orders", path: "/customer/orders", icon: <InboxOutlined /> },
  ],
};

const roleNames: Record<Role, string> = {
  Admin: "Administrator",
  StoreOwner: "Store owner",
  Customer: "Customer",
};

function initials(name?: string) {
  if (!name?.trim()) return "GA";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function SidebarContent({
  role,
  onNavigate,
}: {
  role: Role;
  onNavigate: (path: string) => void;
}) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const items = navigation[role];

  return (
    <div className="sidebar-inner">
      <div className="sidebar-brand">
        <img src="/groceryappy-logo.svg" alt="" className="sidebar-brand-mark" />
        <div>
          <div className="sidebar-brand-name">GroceryAppy</div>
          <div className="sidebar-brand-caption">GROCERY MANAGEMENT</div>
        </div>
      </div>

      <div className="sidebar-profile">
        <Avatar size={42} className="sidebar-avatar">
          {initials(user?.name)}
        </Avatar>
        <div className="min-w-0">
          <div className="sidebar-user-name">{user?.name || "GroceryAppy user"}</div>
          <div className="sidebar-user-role">{roleNames[role]}</div>
        </div>
        <span className="sidebar-online-dot" title="Signed in" />
      </div>

      <div className="sidebar-section-label">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {items.map((item) => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              type="button"
              className={`sidebar-nav-item${active ? " is-active" : ""}`}
              onClick={() => onNavigate(item.path)}
              title={item.label}
            >
              <span className="sidebar-nav-icon">{item.icon}</span>
              <span className="sidebar-nav-label">{item.label}</span>
              {active ? <span className="sidebar-active-dot" /> : null}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help-card">
          <div className="sidebar-help-title">Need a hand?</div>
          <div className="sidebar-help-copy">Your workspace is ready to grow.</div>
        </div>
        <Button
          type="text"
          block
          icon={<LogoutOutlined />}
          className="sidebar-logout"
          onClick={logout}
        >
          Sign out
        </Button>
        <div className="sidebar-version">GroceryAppy · Workspace</div>
      </div>
    </div>
  );
}

export default function Sidebar({ role, mobileOpen, onClose }: SidebarProps) {
  const navigate = useNavigate();

  const goTo = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <>
      <aside className="app-sidebar app-sidebar-desktop">
        <SidebarContent role={role} onNavigate={goTo} />
      </aside>
      <Drawer
        placement="left"
        size={286}
        open={mobileOpen}
        onClose={onClose}
        title={null}
        closable={false}
        styles={{
          body: { padding: 0, background: "#101d2e" },
          section: { background: "#101d2e" },
        }}
        className="app-sidebar-drawer"
      >
        <SidebarContent role={role} onNavigate={goTo} />
      </Drawer>
    </>
  );
}
