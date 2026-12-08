
const statusColors = {
  booked: { backgroundColor: "#dbeafe", color: "#1d4ed8" },
  "in-transit": { backgroundColor: "#ffedd5", color: "#c2410c" },
  "out-for-delivery": { backgroundColor: "#ede9fe", color: "#6d28d9" },
  delivered: { backgroundColor: "#dcfce7", color: "#166534" },
  cancelled: { backgroundColor: "#e2e8f0", color: "#475569" },
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const currentStatus = status || "booked";
  const badgeStyle = statusColors[currentStatus] || {
    backgroundColor: "#e2e8f0",
    color: "#475569",
  };

  return (
    <div className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <span className="tracking-label">TRACKING ID</span>
          <h3>{trackingId}</h3>
        </div>

        <span className="status-badge" style={badgeStyle}>
          {currentStatus.replace(/-/g, " ").toUpperCase()}
        </span>
      </div>

      {serviceType === "express" && (
        <span className="express-tag">EXPRESS</span>
      )}

      <div className="parcel-details">
        <p><span>Destination City</span><strong>{destinationCity}</strong></p>
        <p><span>Weight</span><strong>{weightKg} kg</strong></p>
        <p><span>Service Type</span><strong>{serviceType}</strong></p>
        <p><span>Shipping Charge</span><strong>₹{charge}</strong></p>
      </div>

      {currentStatus === "booked" && (
        <button
          className="cancel-btn"
          onClick={() => onCancel && onCancel(trackingId)}
        >
          Cancel Parcel
        </button>
      )}
    </div>
  );
}

export default ParcelCard;
