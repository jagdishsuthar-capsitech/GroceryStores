import { Button } from "antd";
import { Link } from "react-router-dom";

export default function UnauthorizedPage() {
  return (
    <main className="unauthorized-page">
      <section className="unauthorized-card">
        <div className="unauthorized-code">403</div>
        <h1>Access restricted</h1>
        <p>Your current account does not have permission to open this page. Return to your workspace and continue from there.</p>
        <Button type="primary" size="large"><Link to="/dashboard">Back to dashboard</Link></Button>
      </section>
    </main>
  );
}
