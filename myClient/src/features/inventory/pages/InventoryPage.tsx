import { useCallback, useEffect, useMemo, useState } from "react";
import {
  App as AntApp,
  Button,
  Form,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
} from "antd";
import type { TableColumnsType } from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import PageHeader from "../../../components/common/PageHeader";
import { apiError, dataApi } from "../../../api/data.api";
import type { InventoryItem, Product, Store } from "../../../types/domain.types";
import { useAuth } from "../../auth/AuthContext";

interface InventoryFormValues {
  productId?: string;
  price: number;
  stock: number;
}

export default function InventoryPage() {
  const { message } = AntApp.useApp();
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [storeId, setStoreId] = useState<string>();
  const [loadingStores, setLoadingStores] = useState(true);
  const [loadingItems, setLoadingItems] = useState(false);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [form] = Form.useForm<InventoryFormValues>();
  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const loadStores = useCallback(async () => {
    try {
      const [storeResults, productResults] = await Promise.all([
        isAdmin ? dataApi.stores() : dataApi.myStores(),
        dataApi.products(),
      ]);
      setStores(storeResults);
      setProducts(productResults);
      setStoreId(storeResults[0]?.id);
      if (storeResults[0]) setLoadingItems(true);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setLoadingStores(false);
    }
  }, [isAdmin, message]);

  const loadInventory = useCallback(async (id: string) => {
    try {
      setItems(await dataApi.inventory(id));
    } catch (error) {
      message.error(apiError(error));
      setItems([]);
    } finally {
      setLoadingItems(false);
    }
  }, [message]);

  useEffect(() => {
    let active = true;
    const fetchStores = async () => {
      try {
        const [storeResults, productResults] = await Promise.all([
          isAdmin ? dataApi.stores() : dataApi.myStores(),
          dataApi.products(),
        ]);
        if (!active) return;
        setStores(storeResults);
        setProducts(productResults);
        setStoreId(storeResults[0]?.id);
        if (storeResults[0]) setLoadingItems(true);
      } catch (error) {
        if (active) message.error(apiError(error));
      } finally {
        if (active) setLoadingStores(false);
      }
    };
    void fetchStores();
    return () => {
      active = false;
    };
  }, [isAdmin, message]);

  useEffect(() => {
    if (!storeId) return;
    let active = true;
    dataApi
      .inventory(storeId)
      .then((results) => {
        if (active) setItems(results);
      })
      .catch((error: unknown) => {
        if (active) {
          message.error(apiError(error));
          setItems([]);
        }
      })
      .finally(() => {
        if (active) setLoadingItems(false);
      });
    return () => {
      active = false;
    };
  }, [storeId, message]);

  const openForm = (item?: InventoryItem) => {
    setEditing(item ?? null);
    form.resetFields();
    if (item) form.setFieldsValue({ price: item.price, stock: item.stock });
    setOpen(true);
  };

  const save = async (values: InventoryFormValues) => {
    if (!storeId) return;
    setSaving(true);
    try {
      if (editing) {
        await dataApi.updateInventory(editing.id, {
          price: values.price,
          stock: values.stock,
        });
      } else if (values.productId) {
        await dataApi.createInventory({
          storeId,
          productId: values.productId,
          price: values.price,
          stock: values.stock,
        });
      } else {
        return;
      }
      message.success(editing ? "Inventory updated." : "Product added to inventory.");
      setOpen(false);
      await loadInventory(storeId);
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item: InventoryItem) => {
    try {
      await dataApi.deleteInventory(item.id);
      message.success("Product removed from inventory.");
      if (storeId) await loadInventory(storeId);
    } catch (error) {
      message.error(apiError(error));
    }
  };

  const columns: TableColumnsType<InventoryItem> = [
    {
      title: "Product",
      render: (_, item) => {
        const product = productMap.get(item.productId);
        return (
          <div>
            <div className="font-semibold">{product?.name ?? "Unavailable product"}</div>
            <div className="text-xs text-slate-500">{product?.category}</div>
          </div>
        );
      },
    },
    { title: "Price", dataIndex: "price", render: (price: number) => `$${price.toFixed(2)}` },
    {
      title: "Stock",
      dataIndex: "stock",
      render: (stock: number) => (
        <Tag color={stock === 0 ? "red" : stock <= 10 ? "orange" : "green"}>{stock}</Tag>
      ),
    },
    {
      title: "Updated",
      dataIndex: "updatedAt",
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Actions",
      render: (_, item) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openForm(item)}>
            Edit
          </Button>
          <Popconfirm
            title="Remove this product from the store?"
            onConfirm={() => remove(item)}
          >
            <Button danger icon={<DeleteOutlined />} aria-label={`Remove ${productMap.get(item.productId)?.name ?? "product"}`} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="STOCK & PRICING"
        title="Inventory"
        description="Set store-specific prices and stock for products in your catalog."
        action={
          <div className="flex gap-2">
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                if (storeId) {
                  setLoadingItems(true);
                  void loadInventory(storeId);
                } else {
                  setLoadingStores(true);
                  void loadStores();
                }
              }}
              loading={loadingStores || loadingItems}
            >
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => openForm()}
              disabled={!storeId}
            >
              Add product
            </Button>
          </div>
        }
      />
      <section className="surface-card mb-5 flex flex-wrap items-center justify-between gap-3 p-4">
        <Select
          className="min-w-64"
          loading={loadingStores}
          placeholder="Choose a store"
          value={storeId}
          onChange={(nextStoreId) => {
            setItems([]);
            setLoadingItems(true);
            setStoreId(nextStoreId);
          }}
          options={stores.map((store) => ({ value: store.id, label: store.name }))}
          notFoundContent="No stores available"
        />
        <span className="text-sm text-slate-500">
          {stores.find((store) => store.id === storeId)?.location ?? ""}
        </span>
      </section>
      <section className="surface-card p-4 sm:p-6">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={items}
          loading={loadingItems}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          scroll={{ x: 700 }}
          locale={{ emptyText: storeId ? "No inventory for this store yet." : "Choose a store to view inventory." }}
        />
      </section>
      <Modal
        title={editing ? "Update stock and price" : "Add product to inventory"}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={save}>
          {!editing && (
            <Form.Item
              name="productId"
              label="Product"
              rules={[{ required: true, message: "Choose a product." }]}
            >
              <Select
                showSearch
                optionFilterProp="label"
                options={products
                  .filter((product) => !items.some((item) => item.productId === product.id))
                  .map((product) => ({
                    value: product.id,
                    label: `${product.name} · ${product.category}`,
                  }))}
                placeholder="Choose a product"
              />
            </Form.Item>
          )}
          <Form.Item name="price" label="Price" rules={[{ required: true }]}>
            <InputNumber
              className="w-full!"
              min={0.01}
              max={999999}
              precision={2}
              prefix="$"
            />
          </Form.Item>
          <Form.Item name="stock" label="Stock quantity" rules={[{ required: true }]}>
            <InputNumber className="w-full!" min={0} precision={0} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
