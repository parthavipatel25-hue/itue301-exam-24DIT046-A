
function AgentPanel() {
  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Agent Dashboard</h1>
          <p>Manage parcel deliveries and update shipment status.</p>
        </div>
        <span className="agent-badge">DELIVERY AGENT</span>
      </div>

      <div className="agent-welcome-card">
        <div className="agent-icon">📦</div>
        <h2>Welcome to SwiftParcel</h2>
        <p>
          Your agent dashboard is ready. You can manage parcel
          delivery operations from here.
        </p>
      </div>
    </div>
  );
}

export default AgentPanel;
