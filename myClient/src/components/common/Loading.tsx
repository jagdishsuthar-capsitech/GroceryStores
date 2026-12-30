import { Spin } from "antd";

interface LoadingProps {
  tip?: string;
}

export default function Loading({ tip = "Loading..." }: LoadingProps) {
  return (
    <div className="loading-shell">
      <Spin size="large" tip={tip} />
    </div>
  );
}
