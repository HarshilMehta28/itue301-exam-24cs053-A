import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";
import { cancelParcel, fetchMyParcels } from "../services/api";

const STATUS_OPTIONS = [
  "All",
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered",
  "cancelled",
];

const MyParcelsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    let active = true;

    const loadParcels = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchMyParcels(token);
        if (active) {
          setParcels(data);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        if (active) {
          setError("Unable to load your parcels. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadParcels();

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const filteredParcels =
    statusFilter === "All"
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  const handleCancel = async (trackingId) => {
    setActionError("");
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const updated = await cancelParcel(target._id, token);
      setParcels((prev) =>
        prev.map((p) => (p._id === target._id ? { ...p, ...updated } : p))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setActionError(err.message || "Failed to cancel parcel.");
    }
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
      {actionError && <div className="alert alert-error">{actionError}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <p>
            {parcels.length === 0
              ? "You have not booked any parcels yet."
              : `No parcels found with status "${statusFilter}".`}
          </p>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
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
