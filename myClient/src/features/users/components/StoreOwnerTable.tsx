import { Button, Empty, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { EditOutlined } from "@ant-design/icons";
import ActiveStatusControl from "../../../components/common/ActiveStatusControl";
import type { StoreOwner } from "../user.types";

interface Props {
  data: StoreOwner[];
  loading: boolean;
  onEdit: (owner: StoreOwner) => void;
  onStatusChange: (owner: StoreOwner, isActive: boolean) => Promise<void>;
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export default function StoreOwnerTable({ data, loading, onEdit, onStatusChange }: Props) {
  const columns: ColumnsType<StoreOwner> = [
    {
      title: "STORE OWNER",
      dataIndex: "name",
      key: "name",
      width: 260,
      render: (name: string) => (
        <div className="owner-name-cell">
          <span className="owner-table-avatar">{initials(name)}</span>
          <strong>{name}</strong>
        </div>
      ),
    },
    {
      title: "EMAIL ADDRESS",
      dataIndex: "email",
      key: "email",
      render: (email: string) => <span className="owner-email-cell">{email}</span>,
    },
    {
      title: "ACCOUNT STATUS",
      dataIndex: "isActive",
      key: "status",
      width: 170,
      render: (_: boolean, owner) => (
        <ActiveStatusControl
          active={owner.isActive}
          onChange={(isActive) => onStatusChange(owner, isActive)}
        />
      ),
    },
    {
      title: "DATE ADDED",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 150,
      render: (date: string) => <span className="owner-date-cell">{date ? new Date(date).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }) : "—"}</span>,
    },
    {
      title: "ACTIONS",
      key: "actions",
      width: 120,
      render: (_, owner) => (
        <Button icon={<EditOutlined />} onClick={() => onEdit(owner)}>
          Edit
        </Button>
      ),
    },
  ];

  return (
    <Table<StoreOwner>
      className="owner-table"
      rowKey="id"
      columns={columns}
      dataSource={data}
      loading={loading}
      pagination={{ pageSize: 8, showSizeChanger: false, showTotal: (total) => `${total} store owner${total === 1 ? "" : "s"}` }}
      scroll={{ x: 700 }}
      locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={loading ? "Loading store owners…" : "No store owners found"}><span className="table-empty-hint">Try changing your search or create a new store owner.</span></Empty> }}
    />
  );
}
