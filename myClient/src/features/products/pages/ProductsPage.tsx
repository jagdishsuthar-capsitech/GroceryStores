import { useCallback, useEffect, useState } from "react";
import { App as AntApp, Button, Form, Input, Modal, Table } from "antd";
import type { TableColumnsType } from "antd";
import { EditOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import PageHeader from "../../../components/common/PageHeader";
import ActiveStatusControl from "../../../components/common/ActiveStatusControl";
import { apiError, dataApi } from "../../../api/data.api";
import type { Product } from "../../../types/domain.types";

interface ProductFormValues {
  name: string;
  category: string;
  description?: string;
  imageUrl?: string;
}

export default function ProductsPage() {
  const { message } = AntApp.useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form] = Form.useForm<ProductFormValues>();

  const load = useCallback(async () => {
    try {
      setProducts(await dataApi.products(true));
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    let active = true;
    dataApi
      .products(true)
      .then((results) => {
        if (active) setProducts(results);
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

  const openForm = (product?: Product) => {
    setEditing(product ?? null);
    form.resetFields();
    if (product) {
      form.setFieldsValue({
        name: product.name,
        category: product.category,
        description: product.description,
        imageUrl: product.imageUrl ?? undefined,
      });
    }
    setOpen(true);
  };

  const save = async (values: ProductFormValues) => {
    setSaving(true);
    try {
      const payload = {
        name: values.name.trim(),
        category: values.category.trim(),
        description: values.description?.trim() ?? "",
        imageUrl: values.imageUrl?.trim() || undefined,
      };
      if (editing) await dataApi.updateProduct(editing.id, payload);
      else await dataApi.createProduct(payload);
      message.success(editing ? "Product updated." : "Product created.");
      setOpen(false);
      await load();
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumnsType<Product> = [
    {
      title: "Product",
      render: (_, product) => (
        <div className="flex items-center gap-3">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt=""
              className="h-10 w-10 rounded-lg object-cover"
            />
          ) : (
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-lg" aria-hidden="true">
              🥬
            </span>
          )}
          <div>
            <div className="font-semibold">{product.name}</div>
            <div className="text-xs text-slate-500">{product.category}</div>
          </div>
        </div>
      ),
    },
    { title: "Description", dataIndex: "description", ellipsis: true },
    {
      title: "Availability",
      render: (_, product) => (
        <ActiveStatusControl
          active={product.isActive}
          onChange={async (active) => {
            await dataApi.setProductActive(product.id, active);
            await load();
          }}
        />
      ),
    },
    {
      title: "Actions",
      render: (_, product) => (
        <Button icon={<EditOutlined />} onClick={() => openForm(product)}>
          Edit
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="GLOBAL CATALOG"
        title="Products"
        description="Manage the shared product catalog used by every store."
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
            <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm()}>
              Add product
            </Button>
          </div>
        }
      />
      <section className="surface-card p-4 sm:p-6">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={products}
          loading={loading}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          scroll={{ x: 700 }}
          locale={{ emptyText: "No products in the catalog yet." }}
        />
      </section>
      <Modal
        title={editing ? "Update product" : "Create product"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText={editing ? "Save changes" : "Create product"}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={save}>
          <Form.Item name="name" label="Product name" rules={[{ required: true }, { min: 2, max: 100 }]}>
            <Input maxLength={100} />
          </Form.Item>
          <Form.Item name="category" label="Category" rules={[{ required: true }, { min: 2, max: 100 }]}>
            <Input maxLength={100} placeholder="Fresh produce, dairy..." />
          </Form.Item>
          <Form.Item name="description" label="Description" rules={[{ max: 300 }]}>
            <Input.TextArea rows={3} maxLength={300} showCount />
          </Form.Item>
          <Form.Item name="imageUrl" label="Image URL" rules={[{ type: "url" }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
