import { useEffect, useState } from "react";
import { App as AntApp, Spin } from "antd";
import {
  ArrowUpOutlined,
  InboxOutlined,
  ShopOutlined,
  ShoppingOutlined,
} from "@ant-design/icons";
import { Link } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";
import StatsCard from "../../../components/common/StatsCard";
import { apiError, dataApi } from "../../../api/data.api";
import type { DashboardStats } from "../../../types/domain.types";
import { useAuth } from "../../auth/AuthContext";

export default function StoreOwnerDashboardPage() {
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
        eyebrow="STORE OWNER WORKSPACE"
        title="Dashboard"
        description={`Good to see you, ${firstName}. Here's what's happening across your stores.`}
      />
      <section className="stats-grid" aria-label="Store statistics">
        <StatsCard label="My Stores" value={loading ? "…" : stats?.totalStores ?? "—"} description="Stores assigned to your account" icon={<ShopOutlined />} tone="green" />
        <StatsCard label="Inventory Items" value={loading ? "…" : stats?.totalInventoryItems ?? "—"} description="Products stocked across your stores" icon={<InboxOutlined />} tone="blue" />
        <StatsCard label="Low Stock" value={loading ? "…" : stats?.lowStockItems ?? "—"} description="Items that may need restocking" icon={<ShoppingOutlined />} tone="amber" />
      </section>
      <section className="surface-card owner-next-card">
        <div className="owner-next-icon"><ShopOutlined /></div>
        <div className="owner-next-copy">
          <div className="surface-card-eyebrow">YOUR STORE NETWORK</div>
          <h2>Your stores, connected</h2>
          <p>Manage your store details, set store-specific prices, and keep product availability up to date.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/store-owner/stores" className="dashboard-action-button">My stores <ArrowUpOutlined /></Link>
          <Link to="/store-owner/inventory" className="dashboard-action-button">Manage inventory <ArrowUpOutlined /></Link>
        </div>
      </section>
      {loading && <div className="dashboard-data-note"><Spin size="small" /> Updating store statistics…</div>}
    </div>
  );
}
