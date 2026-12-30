import { useEffect, useState } from "react";
import { App as AntApp, Spin } from "antd";
import { ArrowUpOutlined, InboxOutlined, ShoppingOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";
import StatsCard from "../../../components/common/StatsCard";
import { apiError, dataApi } from "../../../api/data.api";
import { useAuth } from "../../auth/AuthContext";

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const { message } = AntApp.useApp();
  const [availableProducts, setAvailableProducts] = useState<number | null>(null);
  const [orderCount, setOrderCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  useEffect(() => {
    Promise.all([dataApi.productCount(), dataApi.myOrders()])
      .then(([productCount, orders]) => {
        setAvailableProducts(productCount);
        setOrderCount(orders.length);
      })
      .catch((error: unknown) => message.error(apiError(error)))
      .finally(() => setLoading(false));
  }, [message]);

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="CUSTOMER WORKSPACE"
        title="Welcome to GroceryAppy"
        description={`Hello ${firstName}, your everyday grocery experience starts here.`}
      />
      <section className="stats-grid stats-grid-two" aria-label="Shopping statistics">
        <StatsCard label="Catalog Products" value={loading ? "…" : availableProducts ?? "—"} description="Active products in the shared catalog" icon={<ShoppingOutlined />} tone="green" />
        <StatsCard label="My Orders" value={loading ? "…" : orderCount ?? "—"} description="Orders placed from your account" icon={<InboxOutlined />} tone="blue" />
      </section>
      <section className="surface-card customer-empty-card">
        <div className="customer-empty-art"><ShoppingOutlined /></div>
        <div>
          <div className="surface-card-eyebrow">YOUR GROCERY SPACE</div>
          <h2>Your grocery space is ready</h2>
          <p>Browse local stores, add fresh products to your cart, and follow your delivery orders.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/customer/shopping" className="dashboard-action-button">Browse groceries <ArrowUpOutlined /></Link>
            <Link to="/customer/orders" className="dashboard-action-button">View my orders <ArrowUpOutlined /></Link>
          </div>
        </div>
      </section>
      {loading && <div className="dashboard-data-note"><Spin size="small" /> Loading your shopping overview…</div>}
    </div>
  );
}
