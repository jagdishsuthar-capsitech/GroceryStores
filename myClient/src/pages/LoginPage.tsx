import { useState, type ReactNode } from "react";
import { Button, Form, Input, App as AntApp } from "antd";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  LockOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
  ShopOutlined,
  ShoppingOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import AuthShowcase from "../components/common/AuthShowcase";
import { useAuth } from "../features/auth/AuthContext";
import type { Role } from "../types/common.types";

const portals: Array<{
  role: Role;
  title: string;
  detail: string;
  icon: ReactNode;
  className: string;
}> = [
  {
    role: "Admin",
    title: "Admin portal",
    detail: "Manage store owners, stores and the global catalog.",
    icon: <SafetyCertificateOutlined />,
    className: "portal-admin",
  },
  {
    role: "StoreOwner",
    title: "Store owner portal",
    detail: "Manage your stores, inventory, stock and pricing.",
    icon: <ShopOutlined />,
    className: "portal-owner",
  },
  {
    role: "Customer",
    title: "Customer portal",
    detail: "Explore groceries and keep track of your orders.",
    icon: <ShoppingOutlined />,
    className: "portal-customer",
  },
];

export default function LoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const { message } = AntApp.useApp();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const selectedPortal = portals.find((portal) => portal.role === selectedRole);

  const handleLogin = async (values: { email: string; password: string }) => {
    if (!selectedRole) return;
    try {
      setLoading(true);
      const result = await login(values);
      if (result.role !== selectedRole) {
        logout();
        message.error(`This account belongs to the ${result.role} portal. Please choose the correct portal.`);
        return;
      }
      message.success("Welcome back to GroceryAppy.");
      navigate("/dashboard", { replace: true });
    } catch {
      message.error("Login failed. Please check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <AuthShowcase />
      <main className="auth-panel">
        <div className="auth-panel-top"><span>WELCOME TO YOUR WORKSPACE</span><span className="auth-secure-label"><LockOutlined /> SECURE SIGN IN</span></div>
        <div className="auth-panel-content">
          {!selectedRole ? (
            <>
              <div className="auth-step-label"><span className="auth-step-dot" /> STEP 01 — CHOOSE YOUR PORTAL</div>
              <h2 className="auth-title">Where would you like to go?</h2>
              <p className="auth-description">Select the workspace that matches your account to continue.</p>
              <div className="portal-list">
                {portals.map((portal) => (
                  <button
                    key={portal.role}
                    type="button"
                    className={`portal-choice ${portal.className}`}
                    onClick={() => setSelectedRole(portal.role)}
                  >
                    <span className="portal-choice-icon">{portal.icon}</span>
                    <span className="portal-choice-copy"><strong>{portal.title}</strong><small>{portal.detail}</small></span>
                    <ArrowRightOutlined className="portal-choice-arrow" />
                  </button>
                ))}
              </div>
              <div className="auth-panel-bottom">New to GroceryAppy? <Link to="/register">Create a customer account</Link></div>
            </>
          ) : (
            <>
              <button type="button" className="auth-back-button" onClick={() => setSelectedRole(null)}><ArrowLeftOutlined /> All portals</button>
              <div className="auth-step-label"><span className="auth-step-dot" /> STEP 02 — SIGN IN</div>
              <div className={`selected-portal-icon ${selectedPortal?.className}`}>{selectedPortal?.icon}</div>
              <h2 className="auth-title">Welcome back</h2>
              <p className="auth-description">Sign in to your {selectedPortal?.title.toLowerCase()}.</p>
              <Form layout="vertical" onFinish={handleLogin} requiredMark={false} className="auth-form">
                <Form.Item
                  label="Email address"
                  name="email"
                  rules={[
                    { required: true, message: "Please enter your email" },
                    { type: "email", message: "Enter a valid email" },
                  ]}
                >
                  <Input size="large" prefix={<MailOutlined />} placeholder="you@example.com" autoComplete="email" />
                </Form.Item>
                <Form.Item
                  label="Password"
                  name="password"
                  rules={[{ required: true, message: "Please enter your password" }]}
                >
                  <Input.Password size="large" prefix={<LockOutlined />} placeholder="Enter your password" autoComplete="current-password" />
                </Form.Item>
                <Button type="primary" htmlType="submit" block size="large" loading={loading} className="auth-submit-button">
                  Sign in <ArrowRightOutlined />
                </Button>
              </Form>
              {selectedRole === "Customer" ? (
                <div className="auth-panel-bottom">Don't have an account? <Link to="/register">Create one</Link></div>
              ) : (
                <div className="auth-panel-bottom">Need access? Contact your GroceryAppy administrator.</div>
              )}
            </>
          )}
        </div>
        <div className="auth-panel-footer"><span><TeamOutlined /> A workspace for every part of your grocery business</span><span>Privacy · Security</span></div>
      </main>
    </div>
  );
}
