const currentYear = new Date().getFullYear();

export default function AuthShowcase() {
  return (
    <aside className="auth-showcase">
      <div className="auth-showcase-glow auth-glow-one" />
      <div className="auth-showcase-glow auth-glow-two" />
      <div className="auth-showcase-content">
        <div className="auth-brand-lockup">
          <img src="/groceryappy-logo.svg" alt="" />
          <span>GroceryAppy</span>
        </div>
        <div className="auth-showcase-message">
          <div className="auth-kicker"><span /> SMARTER GROCERY OPERATIONS</div>
          <h1>Fresh ideas.<br /><span>Better stores.</span></h1>
          <p>
            Bring your stores, products and inventory together in one simple workspace built for everyday growth.
          </p>
        </div>
        <div className="auth-feature-stack">
          <div className="auth-feature"><span className="auth-feature-mark">01</span><span><strong>One connected workspace</strong><small>Keep store operations organized</small></span></div>
          <div className="auth-feature"><span className="auth-feature-mark">02</span><span><strong>Inventory with clarity</strong><small>Stay on top of stock and pricing</small></span></div>
          <div className="auth-feature"><span className="auth-feature-mark">03</span><span><strong>Built for every role</strong><small>The right tools for your workspace</small></span></div>
        </div>
      </div>
      <div className="auth-showcase-footer"><span>GROCERY MANAGEMENT, SIMPLIFIED</span><span>GroceryAppy © {currentYear}</span></div>
    </aside>
  );
}
