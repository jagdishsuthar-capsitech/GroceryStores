import { useEffect, useMemo, useState } from "react";
import {
  App as AntApp,
  Badge,
  Button,
  Card,
  Drawer,
  Empty,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Spin,
  Typography,
} from "antd";
import { DeleteOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { apiError, dataApi } from "../../../api/data.api";
import type { InventoryItem, Product, Store } from "../../../types/domain.types";

interface CartLine {
  inventory: InventoryItem;
  quantity: number;
}

interface CheckoutValues {
  deliveryAddress: string;
}

export default function ShoppingPage() {
  const { message } = AntApp.useApp();
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [storeId, setStoreId] = useState<string>();
  const [loadingStores, setLoadingStores] = useState(true);
  const [loadingInventory, setLoadingInventory] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [form] = Form.useForm<CheckoutValues>();

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );
  const cartTotal = useMemo(
    () => cart.reduce((total, line) => total + line.inventory.price * line.quantity, 0),
    [cart],
  );
  const itemCount = cart.reduce((total, line) => total + line.quantity, 0);

  useEffect(() => {
    const load = async () => {
      setLoadingStores(true);
      try {
        const [storeResults, productResults] = await Promise.all([
          dataApi.shoppingStores(),
          dataApi.products(),
        ]);
        setStores(storeResults);
        setProducts(productResults);
        setLoadingInventory(storeResults.length > 0);
        setStoreId(storeResults[0]?.id);
      } catch (error) {
        message.error(apiError(error));
      } finally {
        setLoadingStores(false);
      }
    };
    void load();
  }, [message]);

  useEffect(() => {
    if (!storeId) return;

    let active = true;
    dataApi
      .shoppingInventory(storeId)
      .then((items) => {
        if (active) setInventory(items);
      })
      .catch((error: unknown) => {
        if (active) {
          setInventory([]);
          message.error(apiError(error));
        }
      })
      .finally(() => {
        if (active) setLoadingInventory(false);
      });

    return () => {
      active = false;
    };
  }, [storeId, message]);

  const addToCart = (item: InventoryItem) => {
    const existing = cart.find((line) => line.inventory.id === item.id);
    if (existing && existing.quantity >= item.stock) {
      message.warning("You have reached the available stock for this item.");
      return;
    }

    setCart((current) =>
      current.some((line) => line.inventory.id === item.id)
        ? current.map((line) =>
            line.inventory.id === item.id
              ? { ...line, quantity: line.quantity + 1 }
              : line,
          )
        : [...current, { inventory: item, quantity: 1 }],
    );
    message.success(`${productMap.get(item.productId)?.name ?? "Item"} added to cart.`);
  };

  const setQuantity = (inventoryId: string, value: number | null) => {
    const item = inventory.find((entry) => entry.id === inventoryId);
    if (!item) return;
    const quantity = Math.max(1, Math.min(value ?? 1, item.stock));
    setCart((current) =>
      current.map((line) =>
        line.inventory.id === inventoryId ? { ...line, quantity } : line,
      ),
    );
  };

  const checkout = async (values: CheckoutValues) => {
    if (!storeId || cart.length === 0) return;
    setCheckoutBusy(true);
    try {
      const order = await dataApi.checkout({
        storeId,
        deliveryAddress: values.deliveryAddress.trim(),
        items: cart.map((line) => ({
          inventoryId: line.inventory.id,
          quantity: line.quantity,
        })),
      });
      setCart([]);
      setCartOpen(false);
      form.resetFields();
      message.success(`Order #${order.id.slice(-7).toUpperCase()} placed successfully.`);
      try {
        setInventory(await dataApi.shoppingInventory(storeId));
      } catch (error) {
        message.error(`Order placed, but inventory could not be refreshed: ${apiError(error)}`);
      }
    } catch (error) {
      message.error(apiError(error));
    } finally {
      setCheckoutBusy(false);
    }
  };

  const availableItems = inventory.filter(
    (item) => item.stock > 0 && productMap.has(item.productId),
  );
  const isLoading = loadingStores || loadingInventory;

  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Typography.Title level={2} className="mb-1!">
            Fresh picks for you
          </Typography.Title>
          <Typography.Text type="secondary">
            Choose a local store and shop what is available today.
          </Typography.Text>
        </div>
        <Space wrap>
          <Select
            className="min-w-56"
            value={storeId}
            placeholder="Choose a store"
            loading={loadingStores}
            onChange={(nextStoreId) => {
              setCart([]);
              setInventory([]);
              setLoadingInventory(true);
              setStoreId(nextStoreId);
            }}
            options={stores.map((store) => ({ value: store.id, label: store.name }))}
            notFoundContent="No active stores available"
          />
          <Badge count={itemCount} color="#16794b">
            <Button size="large" icon={<ShoppingCartOutlined />} onClick={() => setCartOpen(true)}>
              Your cart
            </Button>
          </Badge>
        </Space>
      </div>

      {isLoading ? (
        <div className="surface-card flex min-h-72 items-center justify-center">
          <Spin size="large" />
        </div>
      ) : !stores.length ? (
        <div className="surface-card p-12">
          <Empty description="No active stores are available right now." />
        </div>
      ) : !availableItems.length ? (
        <div className="surface-card p-12">
          <Empty description="This store has no products in stock yet." />
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {availableItems.map((item) => {
            const product = productMap.get(item.productId);
            if (!product) return null;
            const quantityInCart =
              cart.find((line) => line.inventory.id === item.id)?.quantity ?? 0;
            return (
              <Card
                key={item.id}
                hoverable
                className="overflow-hidden rounded-2xl!"
                cover={
                  product.imageUrl ? (
                    <img
                      alt={product.name}
                      src={product.imageUrl}
                      className="h-48! object-cover"
                    />
                  ) : (
                    <div className="grid h-48 place-items-center bg-linear-to-br from-green-50 to-lime-100 text-6xl" aria-hidden="true">
                      🥑
                    </div>
                  )
                }
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <Typography.Text type="secondary">{product.category}</Typography.Text>
                    <Typography.Title level={4} className="mb-0! mt-1!">
                      {product.name}
                    </Typography.Title>
                  </div>
                  <span className="text-xl font-bold text-emerald-700">
                    ${item.price.toFixed(2)}
                  </span>
                </div>
                <Typography.Paragraph ellipsis={{ rows: 2 }} className="min-h-11 text-slate-500">
                  {product.description || "Fresh quality from your local store."}
                </Typography.Paragraph>
                <div className="flex items-center justify-between gap-3">
                  <Typography.Text type="secondary">
                    {item.stock - quantityInCart} available
                  </Typography.Text>
                  <Button
                    type="primary"
                    onClick={() => addToCart(item)}
                    disabled={quantityInCart >= item.stock}
                  >
                    {quantityInCart ? `In cart (${quantityInCart})` : "Add to cart"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Drawer
        title={`Your cart (${itemCount})`}
        width={440}
        open={cartOpen}
        onClose={() => setCartOpen(false)}
      >
        {cart.length === 0 ? (
          <Empty description="Your cart is waiting for something fresh." />
        ) : (
          <>
            <div className="mb-5 space-y-4">
              {cart.map((line) => (
                <div
                  key={line.inventory.id}
                  className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">
                      {productMap.get(line.inventory.productId)?.name ?? "Product"}
                    </div>
                    <div className="text-sm text-slate-500">
                      ${line.inventory.price.toFixed(2)} each
                    </div>
                  </div>
                  <InputNumber
                    min={1}
                    max={line.inventory.stock}
                    value={line.quantity}
                    onChange={(value) => setQuantity(line.inventory.id, value)}
                    aria-label={`Quantity for ${productMap.get(line.inventory.productId)?.name ?? "product"}`}
                  />
                  <Button
                    danger
                    type="text"
                    icon={<DeleteOutlined />}
                    aria-label={`Remove ${productMap.get(line.inventory.productId)?.name ?? "item"}`}
                    onClick={() =>
                      setCart((current) =>
                        current.filter((entry) => entry.inventory.id !== line.inventory.id),
                      )
                    }
                  />
                </div>
              ))}
            </div>
            <div className="mb-5 flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <Form form={form} layout="vertical" onFinish={checkout}>
              <Form.Item
                name="deliveryAddress"
                label="Delivery address"
                rules={[
                  { required: true, whitespace: true, message: "Enter a delivery address." },
                  { min: 5, max: 250, message: "Address must be between 5 and 250 characters." },
                ]}
              >
                <Input.TextArea rows={3} maxLength={250} showCount placeholder="Street, city, postal code" />
              </Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={checkoutBusy}
                disabled={!storeId || cart.length === 0}
                block
                size="large"
              >
                Place order · ${cartTotal.toFixed(2)}
              </Button>
            </Form>
            <Typography.Paragraph type="secondary" className="mt-3! text-xs!">
              Your order is confirmed by the store. Payment is handled on delivery.
            </Typography.Paragraph>
          </>
        )}
      </Drawer>
    </>
  );
}
