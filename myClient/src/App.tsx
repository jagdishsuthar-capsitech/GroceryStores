import { lazy, Suspense } from "react";
import { Spin } from "antd";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const UnauthorizedPage = lazy(() => import("./pages/UnauthorizedPage"));
const AdminLayout = lazy(() => import("./layout/AdminLayout"));
const StoreOwnerLayout = lazy(() => import("./layout/StoreOwnerLayout"));
const CustomerLayout = lazy(() => import("./layout/CustomerLayout"));
const DashboardRedirect = lazy(() => import("./features/dashboard/pages/DashboardRedirect"));
const AdminDashboardPage = lazy(() => import("./features/dashboard/pages/AdminDashboardPage"));
const StoreOwnerDashboardPage = lazy(() => import("./features/dashboard/pages/StoreOwnerDashboardPage"));
const CustomerDashboardPage = lazy(() => import("./features/dashboard/pages/CustomerDashboardPage"));
const StoreOwnersPage = lazy(() => import("./features/users/pages/StoreOwnersPage"));
const StoresPage = lazy(() => import("./features/stores/pages/StoresPage"));
const ProductsPage = lazy(() => import("./features/products/pages/ProductsPage"));
const InventoryPage = lazy(() => import("./features/inventory/pages/InventoryPage"));
const OrdersPage = lazy(() => import("./features/orders/pages/OrdersPage"));
const ShoppingPage = lazy(() => import("./features/shopping/pages/ShoppingPage"));
const CustomerOrdersPage = lazy(() => import("./features/shopping/pages/CustomerOrdersPage"));

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Spin size="large" />
        </div>
      }
    >
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Dashboard redirect */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardRedirect />} />
        </Route>

        {/* Admin routes */}
        <Route element={<ProtectedRoute roles={["Admin"]} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/users" element={<StoreOwnersPage />} />
            <Route path="/stores" element={<StoresPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/orders" element={<OrdersPage />} />
          </Route>
        </Route>

        {/* StoreOwner routes */}
        <Route element={<ProtectedRoute roles={["StoreOwner"]} />}>
          <Route element={<StoreOwnerLayout />}>
            <Route
              path="/store-owner/dashboard"
              element={<StoreOwnerDashboardPage />}
            />
            <Route path="/store-owner/stores" element={<StoresPage />} />
            <Route path="/store-owner/inventory" element={<InventoryPage />} />
          </Route>
        </Route>

        {/* Customer routes */}
        <Route element={<ProtectedRoute roles={["Customer"]} />}>
          <Route element={<CustomerLayout />}>
            <Route
              path="/customer/dashboard"
              element={<CustomerDashboardPage />}
            />
            <Route path="/customer/shopping" element={<ShoppingPage />} />
            <Route path="/customer/orders" element={<CustomerOrdersPage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
