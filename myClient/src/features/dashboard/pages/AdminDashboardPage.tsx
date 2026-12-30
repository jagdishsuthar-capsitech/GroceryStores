import { useEffect, useState } from "react";
import { App as AntApp, Spin } from "antd";
import {
  ArrowUpOutlined,
  CheckCircleOutlined,
  ShopOutlined,
  ShoppingOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { Link } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";
import StatsCard from "../../../components/common/StatsCard";
import { apiError, dataApi } from "../../../api/data.api";
import type { DashboardStats } from "../../../types/domain.types";
import { useAuth } from "../../auth/AuthContext";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { message } = AntApp.useApp();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  useEffect(() => {
    dataApi.dashboard()
      .then(setStats)
      .catch((error: unknown) => message.error(apiError(error)))
      .finally(() => setLoading(false));
  }, [message]);

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="ADMIN WORKSPACE"
        title="Dashboard"
        description={`Welcome back, ${firstName}. Here's your platform at a glance.`}
      />

      <section className="stats-grid" aria-label="Platform statistics">
        <StatsCard
          label="Total Users"
          value={loading ? "…" : stats?.totalUsers ?? "—"}
          description="Accounts across the platform"
          icon={<TeamOutlined />}
          tone="green"
        />
        <StatsCard
          label="Total Stores"
          value={loading ? "…" : stats?.totalStores ?? "—"}
          description="Stores connected to the platform"
          icon={<ShopOutlined />}
          tone="blue"
        />
        <StatsCard
          label="Global Products"
          value={loading ? "…" : stats?.totalProducts ?? "—"}
          description="Products in the shared catalog"
          icon={<ShoppingOutlined />}
          tone="amber"
        />
      </section>

      <section className="dashboard-lower-grid">
        <div className="surface-card dashboard-welcome-card">
          <div className="dashboard-welcome-icon"><CheckCircleOutlined /></div>
          <div className="surface-card-eyebrow">YOUR NEXT STEP</div>
          <h2>Build your store network</h2>
          <p>
            Add store owners, assign stores and build your shared product catalog.
          </p>
          <Link to="/users" className="dashboard-action-button">
            Manage store owners <ArrowUpOutlined />
          </Link>
        </div>

        <div className="surface-card overview-card">
          <div className="surface-card-heading">
            <div>
              <div className="surface-card-eyebrow">PLATFORM OVERVIEW</div>
              <h2>Everything in one place</h2>
            </div>
            <span className="overview-status">Workspace</span>
          </div>
          <div className="overview-list-row">
            <span className="overview-list-icon green"><TeamOutlined /></span>
            <div><strong>Store owner management</strong><span>Create and manage store owner accounts</span></div>
            <ArrowUpOutlined className="overview-arrow" />
          </div>
          <div className="overview-list-row">
            <span className="overview-list-icon blue"><ShopOutlined /></span>
            <div><strong>Store operations</strong><span>Manage multiple stores from one account</span></div>
            <Link to="/stores" className="dashboard-action-button">Manage stores</Link>
          </div>
          <div className="overview-list-row">
            <span className="overview-list-icon amber"><ShoppingOutlined /></span>
            <div><strong>Global product catalog</strong><span>Maintain the shared product list</span></div>
            <Link to="/products" className="dashboard-action-button">Manage products</Link>
          </div>
        </div>
      </section>
      {loading && <div className="dashboard-data-note"><Spin size="small" /> Updating platform statistics…</div>}
    </div>
  );
}
