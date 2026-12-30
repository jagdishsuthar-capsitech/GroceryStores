import { useCallback, useEffect, useState } from "react";
import { App as AntApp, Button, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { ReloadOutlined } from "@ant-design/icons";
import PageHeader from "../../../components/common/PageHeader";
import { apiError, dataApi } from "../../../api/data.api";
import type { Order } from "../../../types/domain.types";

export default function OrdersPage() {
  const { message } = AntApp.useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setOrders(await dataApi.allOrders());
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    let active = true;
    dataApi
      .allOrders()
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

  const columns: TableColumnsType<Order> = [
    {
      title: "Order",
      dataIndex: "id",
      render: (id: string) => <span className="font-semibold">#{id.slice(-7).toUpperCase()}</span>,
    },
    { title: "Customer", dataIndex: "customerName" },
    { title: "Store", dataIndex: "storeName" },
    {
      title: "Items",
      render: (_, order) => order.items.reduce((quantity, item) => quantity + item.quantity, 0),
    },
    { title: "Total", dataIndex: "total", render: (total: number) => `$${total.toFixed(2)}` },
    {
      title: "Status",
      dataIndex: "status",
      render: (status: string) => <Tag color="green">{status}</Tag>,
    },
    {
      title: "Placed",
      dataIndex: "createdAt",
      render: (date: string) => new Date(date).toLocaleString(),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="ORDER ACTIVITY"
        title="Orders"
        description="Review customer orders placed across your stores."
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
      <section className="surface-card p-4 sm:p-6">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={orders}
          loading={loading}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          scroll={{ x: 760 }}
          locale={{ emptyText: "No customer orders yet." }}
        />
      </section>
    </>
  );
}
