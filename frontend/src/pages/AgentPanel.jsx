import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  fetchAllParcels,
  fetchHubs,
  toggleHubOperational,
  updateParcelStatus,
} from "../services/api";

const NEXT_STATUS_OPTIONS = [
  "in-transit",
  "out-for-delivery",
  "delivered",
];

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

const AgentPanel = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [parcelId, setParcelId] = useState("");
  const [nextStatus, setNextStatus] = useState("in-transit");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const [hubRes, parcelRes] = await Promise.allSettled([
        fetchHubs(),
        fetchAllParcels(token),
      ]);

      if (hubRes.status === "fulfilled") {
        setHubs(hubRes.value);
      }
      if (parcelRes.status === "fulfilled") {
        setParcels(parcelRes.value);
      } else {
        const err = parcelRes.reason;
        if (err?.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setError(
          err?.message || "Failed to load parcels. Make sure backend is restarted."
        );
      }
    };
    loadData();
  }, [token, logout, navigate]);

  const handleSelectParcel = (selectedId) => {
    setParcelId(selectedId);
    const found = parcels.find((p) => p._id === selectedId);
    if (found) {
      const idx = FLOW.indexOf(found.status);
      if (idx !== -1 && idx + 1 < FLOW.length) {
        setNextStatus(FLOW[idx + 1]);
      }
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    if (!parcelId.trim()) {
      setError("Please select a parcel.");
      return;
    }

    setLoading(true);
    try {
      const updated = await updateParcelStatus(
        parcelId.trim(),
        nextStatus,
        token
      );
      setParcels((prev) =>
        prev.map((p) => (p._id === updated._id ? { ...p, ...updated } : p))
      );
      setMessage(
        `Parcel ${updated.trackingId} updated to "${updated.status}".`
      );
      const idx = FLOW.indexOf(updated.status);
      if (idx !== -1 && idx + 1 < FLOW.length) {
        setNextStatus(FLOW[idx + 1]);
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(err.message || "Failed to update parcel status.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleHub = async (hubId) => {
    setMessage("");
    setError("");
    try {
      const updated = await toggleHubOperational(hubId, token);
      setHubs((prev) =>
        prev.map((h) => (h._id === updated._id ? updated : h))
      );
      setMessage(
        `${updated.name} is now ${
          updated.isOperational ? "Operational" : "Non-Operational"
        }.`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(err.message || "Failed to toggle hub status.");
    }
  };

  return (
    <div>
      <div className="card">
        <div className="page-header">
          <h2>Agent Operations Panel</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        <form onSubmit={handleStatusUpdate}>
          <div className="form-group">
            <label htmlFor="parcelSelect">Select Parcel</label>
            <select
              id="parcelSelect"
              className="form-control"
              value={parcelId}
              onChange={(e) => handleSelectParcel(e.target.value)}
            >
              <option value="">-- Select a Parcel --</option>
              {parcels.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.trackingId} — {p.destinationCity} ({p.status})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="nextStatus">Next Status</label>
            <select
              id="nextStatus"
              className="form-control"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              {NEXT_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Updating..." : "Update Parcel Status"}
          </button>
        </form>
      </div>

      <div className="card agent-section">
        <h3 style={{ marginBottom: "0.75rem" }}>Hub Operational Status</h3>
        {hubs.length === 0 ? (
          <p className="muted">No hubs loaded.</p>
        ) : (
          hubs.map((hub) => (
            <div key={hub._id} className="hub-row">
              <div>
                <strong>{hub.name}</strong> ({hub.city} - {hub.pincode})
                <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                  Status:{" "}
                  <strong>
                    {hub.isOperational ? "Operational" : "Non-Operational"}
                  </strong>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-navy"
                onClick={() => handleToggleHub(hub._id)}
              >
                Toggle Availability
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AgentPanel;
