import { useState } from "react";
import ParcelCard from "../components/ParcelCard";

const STATUS_OPTIONS = [
  "All",
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

const MyParcelsPage = () => {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredParcels =
    statusFilter === "All"
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;
    setParcels((prev) =>
      prev.map((p) =>
        p._id === target._id ? { ...p, status: "cancelled" } : p
      )
    );
  };

  return (
    <div>
      <div className="page-header">
        <h2>My Parcels</h2>
        <div className="filter-bar">
          <label htmlFor="statusFilter" style={{ fontWeight: 600 }}>
            Filter by Status:
          </label>
          <select
            id="statusFilter"
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="loading-text">Loading your parcels...</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <p>No parcels found.</p>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyParcelsPage;
