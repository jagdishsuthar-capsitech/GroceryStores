import { useCallback, useEffect, useState } from "react";
import { App as AntApp, Button, Form, Input, Modal, Select, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { EditOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import PageHeader from "../../../components/common/PageHeader";
import ActiveStatusControl from "../../../components/common/ActiveStatusControl";
import { apiError, dataApi } from "../../../api/data.api";
import type { Store, User } from "../../../types/domain.types";
import { useAuth } from "../../auth/AuthContext";

interface StoreFormValues {
  name: string;
  location: string;
  phone: string;
  imageUrl?: string;
  ownerId?: string;
}

export default function StoresPage() {
  const { message } = AntApp.useApp();
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";
  const [stores, setStores] = useState<Store[]>([]);
  const [owners, setOwners] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Store | null>(null);
  const [form] = Form.useForm<StoreFormValues>();

  const load = useCallback(async () => {
    try {
      const storeRequest = isAdmin ? dataApi.stores(true) : dataApi.myStores();
      const [storeResults, userResults] = await Promise.all([
        storeRequest,
        isAdmin ? dataApi.users() : Promise.resolve([]),
      ]);
      setStores(storeResults);
      setOwners(userResults.filter((item) => item.role === "StoreOwner" && item.isActive));
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [isAdmin, message]);

  useEffect(() => {
    let active = true;
    const fetchStores = async () => {
      try {
        const [storeResults, userResults] = await Promise.all([
          isAdmin ? dataApi.stores(true) : dataApi.myStores(),
          isAdmin ? dataApi.users() : Promise.resolve([]),
        ]);
        if (!active) return;
        setStores(storeResults);
        setOwners(userResults.filter((item) => item.role === "StoreOwner" && item.isActive));
      } catch (error) {
        if (active) message.error(apiError(error));
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchStores();
    return () => {
      active = false;
    };
  }, [isAdmin, message]);

  const openForm = (store?: Store) => {
    setEditing(store ?? null);
    form.resetFields();
    if (store) {
      form.setFieldsValue({
        name: store.name,
        location: store.location,
        phone: store.phone,
        imageUrl: store.imageUrl ?? undefined,
      });
    }
    setOpen(true);
  };

  const save = async (values: StoreFormValues) => {
    setSaving(true);
    try {
      const payload = {
        name: values.name.trim(),
        location: values.location.trim(),
        phone: values.phone.trim(),
        imageUrl: values.imageUrl?.trim() || undefined,
      };
      if (editing) {
        await dataApi.updateStore(editing.id, payload);
      } else if (isAdmin && values.ownerId) {
        await dataApi.createStore(payload, values.ownerId);
      } else {
        return;
      }
      message.success(editing ? "Store updated." : "Store created.");
      setOpen(false);
      await load();
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumnsType<Store> = [
    {
      title: "Store",
      render: (_, store) => (
        <div>
          <div className="font-semibold">{store.name}</div>
          <div className="text-xs text-slate-500">{store.location}</div>
        </div>
      ),
    },
    ...(isAdmin
      ? [
          {
            title: "Owner",
            dataIndex: "ownerId",
            render: (ownerId: string) =>
              owners.find((owner) => owner.id === ownerId)?.name ?? "Assigned owner",
          },
        ]
      : []),
    { title: "Phone", dataIndex: "phone" },
    ...(isAdmin
      ? [
          {
            title: "Status",
            render: (_: unknown, store: Store) => (
              <ActiveStatusControl
                active={store.isActive}
                onChange={async (active) => {
                  await dataApi.setStoreActive(store.id, active);
                  await load();
                }}
              />
            ),
          },
        ]
      : [{ title: "Status", render: (_: unknown, store: Store) => <Tag color="green">{store.isActive ? "Active" : "Inactive"}</Tag> }]),
    {
      title: "Actions",
      render: (_: unknown, store: Store) =>
        !store.isActive && !isAdmin ? null : (
          <Button icon={<EditOutlined />} onClick={() => openForm(store)}>
            Edit
          </Button>
        ),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="STORE OPERATIONS"
        title={isAdmin ? "Stores" : "My Stores"}
        description={
          isAdmin
            ? "Create stores, assign owners and manage store availability."
            : "Review and update the stores assigned to your account."
        }
        action={
          <div className="flex gap-2">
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
            {isAdmin && (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm()}>
                Add store
              </Button>
            )}
          </div>
        }
      />
      <section className="surface-card p-4 sm:p-6">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={stores}
          loading={loading}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          scroll={{ x: 700 }}
          locale={{ emptyText: "No stores are assigned yet." }}
        />
      </section>
      <Modal
        title={editing ? "Update store" : "Create store"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText={editing ? "Save changes" : "Create store"}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={save}>
          {!editing && isAdmin && (
            <Form.Item
              name="ownerId"
              label="Store owner"
              rules={[{ required: true, message: "Choose an active store owner." }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={owners.map((owner) => ({
                  value: owner.id,
                  label: `${owner.name} — ${owner.email}`,
                }))}
                placeholder="Choose an owner"
              />
            </Form.Item>
          )}
          <Form.Item name="name" label="Store name" rules={[{ required: true }, { min: 2, max: 100 }]}>
            <Input maxLength={100} />
          </Form.Item>
          <Form.Item name="location" label="Location" rules={[{ required: true }, { min: 2, max: 250 }]}>
            <Input maxLength={250} />
          </Form.Item>
          <Form.Item name="phone" label="Phone" rules={[{ required: true }, { type: "string" }]}>
            <Input maxLength={30} />
          </Form.Item>
          <Form.Item name="imageUrl" label="Image URL" rules={[{ type: "url" }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
