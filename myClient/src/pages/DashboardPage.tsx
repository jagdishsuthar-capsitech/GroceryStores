import { Button, Card, Typography } from "antd";
import { useAuth } from "../features/auth/AuthContext";

const { Title, Text } = Typography;

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mb-6 flex items-center justify-between">
        <Title level={2}>GroceryAppy Dashboard</Title>
        <Button danger onClick={logout}>
          Logout
        </Button>
      </div>

      <Card className="max-w-md">
        <Title level={4}>Welcome, {user?.name}</Title>
        <Text>Your role: {user?.role}</Text>
      </Card>
    </div>
  );
}
