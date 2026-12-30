import { useCallback, useEffect, useState } from "react";
import { App as AntApp, Button, Card, Empty, Spin, Tag, Typography } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import PageHeader from "../../../components/common/PageHeader";
import { apiError, dataApi } from "../../../api/data.api";
import type { Order } from "../../../types/domain.types";

export default function CustomerOrdersPage() {
  const { message } = AntApp.useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setOrders(await dataApi.myOrders());
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    let active = true;
    dataApi
      .myOrders()
      .then((results) => {
        if (active) setOrders(results);
      })
      .catch((error: unknown) => {
        if (active) message.error(apiError(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [message]);

  return (
    <>
      <PageHeader
        eyebrow="ORDER HISTORY"
        title="My Orders"
        description="Review your recent orders and delivery details."
        action={
          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              setLoading(true);
              void load();
            }}
            loading={loading}
          >
            Refresh
          </Button>
        }
      />
      {loading ? (
        <div className="surface-card flex min-h-56 items-center justify-center">
          <Spin size="large" />
        </div>
      ) : orders.length === 0 ? (
        <div className="surface-card p-12">
          <Empty description="You haven't placed an order yet." />
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id} className="rounded-2xl!">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-bold">
                    Order #{order.id.slice(-7).toUpperCase()} · {order.storeName}
                  </div>
                  <div className="text-sm text-slate-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>
                <Tag color="green">{order.status}</Tag>
              </div>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between gap-4 text-sm"
                  >
                    <span>
                      {item.productName} × {item.quantity}
                    </span>
                    <span>${item.lineTotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 border-t pt-3 text-sm text-slate-500">
                Deliver to: {order.deliveryAddress}
              </div>
              <div className="mt-3 flex justify-between font-bold">
                <Typography.Text strong>Total</Typography.Text>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
