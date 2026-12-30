import { Button, Typography } from "antd";
import { LogoutOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import { useAuth } from "../../features/auth/AuthContext";

const { Text } = Typography;

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6">
      <div className="flex items-center gap-2">
        <ShoppingCartOutlined className="text-xl! text-green-700!" />
        <Text strong className="text-lg">
          GroceryAppy
        </Text>
      </div>

      <div className="flex items-center gap-4">
        <Text className="capitalize!">{user?.name}</Text>
        <Button danger icon={<LogoutOutlined />} onClick={logout}>
          Logout
        </Button>
      </div>
    </header>
  );
}
