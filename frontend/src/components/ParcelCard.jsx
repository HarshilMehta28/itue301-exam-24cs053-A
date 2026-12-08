const STATUS_COLORS = {
  booked: "#2563eb",
  "in-transit": "#f97316",
  "out-for-delivery": "#9333ea",
  delivered: "#16a34a",
  cancelled: "#64748b",
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) => {
  const badgeColor = STATUS_COLORS[status] || "#64748b";

  return (
    <div className="card parcel-card">
      <div>
        <div className="parcel-card-top">
          <span className="tracking-id">{trackingId}</span>
          <div className="badge-group">
            {serviceType === "express" && (
              <span className="express-tag">EXPRESS</span>
            )}
            <span
              className="status-pill"
              style={{ backgroundColor: badgeColor }}
            >
              {status}
            </span>
          </div>
        </div>

        <div className="parcel-details" style={{ marginTop: "0.75rem" }}>
          <div>
            <span>Destination:</span> <strong>{destinationCity}</strong>
          </div>
          <div>
            <span>Weight:</span> {weightKg} kg
          </div>
          <div>
            <span>Service:</span> {serviceType}
          </div>
          <div>
            <span>Charge:</span> <strong>₹{charge}</strong>
          </div>
        </div>
      </div>

      {status === "booked" && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </div>
  );
};

export default ParcelCard;
