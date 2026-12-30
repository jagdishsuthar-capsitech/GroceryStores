import { useState } from "react";
import { Button, Form, Input, App as AntApp } from "antd";
import { ArrowLeftOutlined, ArrowRightOutlined, LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import AuthShowcase from "../components/common/AuthShowcase";
import { useAuth } from "../features/auth/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { message } = AntApp.useApp();
  const [loading, setLoading] = useState(false);

  const handleRegister = async (values: { name: string; email: string; password: string }) => {
    try {
      setLoading(true);
      await register(values);
      message.success("Account created. Please sign in.");
      navigate("/login", { replace: true });
    } catch {
      message.error("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <AuthShowcase />
      <main className="auth-panel">
        <div className="auth-panel-top"><span>JOIN GROCERYAPPY</span><span className="auth-secure-label"><LockOutlined /> SECURE REGISTRATION</span></div>
        <div className="auth-panel-content register-panel-content">
          <Link to="/login" className="auth-back-button"><ArrowLeftOutlined /> Back to sign in</Link>
          <div className="auth-step-label"><span className="auth-step-dot" /> CUSTOMER ACCOUNT</div>
          <h2 className="auth-title">Create your account</h2>
          <p className="auth-description">Set up your customer profile and get started with GroceryAppy.</p>
          <Form layout="vertical" onFinish={handleRegister} requiredMark={false} className="auth-form">
            <Form.Item label="Full name" name="name" rules={[{ required: true, message: "Please enter your name" }, { min: 2, message: "Name must have at least 2 characters" }]}>
              <Input size="large" prefix={<UserOutlined />} placeholder="Enter your full name" autoComplete="name" />
            </Form.Item>
            <Form.Item label="Email address" name="email" rules={[{ required: true, message: "Please enter your email" }, { type: "email", message: "Enter a valid email" }]}>
              <Input size="large" prefix={<MailOutlined />} placeholder="you@example.com" autoComplete="email" />
            </Form.Item>
            <Form.Item label="Password" name="password" rules={[{ required: true, message: "Please enter your password" }, { min: 8, message: "Minimum 8 characters required" }]}>
              <Input.Password size="large" prefix={<LockOutlined />} placeholder="Create a password" autoComplete="new-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={loading} className="auth-submit-button">
              Create account <ArrowRightOutlined />
            </Button>
          </Form>
          <div className="auth-panel-bottom">Already registered? <Link to="/login">Sign in</Link></div>
        </div>
        <div className="auth-panel-footer"><span>GroceryAppy · Fresh stock. Clear control.</span><span>Privacy · Security</span></div>
      </main>
    </div>
  );
}
