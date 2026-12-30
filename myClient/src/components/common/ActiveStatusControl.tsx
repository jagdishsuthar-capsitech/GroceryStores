import { useState } from "react";
import { App as AntApp, Button, Popconfirm, Space, Tag } from "antd";
import { apiError } from "../../api/data.api";

interface Props {
  active: boolean;
  onChange: (active: boolean) => Promise<void>;
}

export default function ActiveStatusControl({ active, onChange }: Props) {
  const { message } = AntApp.useApp();
  const [loading, setLoading] = useState(false);

  const changeStatus = async () => {
    setLoading(true);
    try {
      await onChange(!active);
      message.success(`Item ${active ? "deactivated" : "activated"}.`);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Space>
      <Tag color={active ? "green" : "default"}>{active ? "Active" : "Inactive"}</Tag>
      <Popconfirm
        title={`${active ? "Deactivate" : "Activate"} this item?`}
        onConfirm={changeStatus}
      >
        <Button size="small" loading={loading}>
          {active ? "Deactivate" : "Activate"}
        </Button>
      </Popconfirm>
    </Space>
  );
}
