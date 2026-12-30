import ReactDOM from "react-dom/client";

import { ConfigProvider, App as AntApp } from "antd";
import { BrowserRouter } from "react-router-dom";

import App from "./App";

import "./index.css";
import { AuthProvider } from "./features/auth/AuthContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ConfigProvider
    theme={{
      token: {
        colorPrimary: "#218a58",
        colorSuccess: "#218a58",
        borderRadius: 10,
        fontFamily: "DM Sans, Inter, system-ui, sans-serif",
      },
    }}
  >
    <AntApp>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </AntApp>
  </ConfigProvider>,
);
