import { useState } from "react";

const BookParcelPage = () => {
  const [hubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState("standard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Derived state: calculate estimated charge directly during rendering
  const parsedWeight = Number(weightKg);
  const isValidWeight =
    Number.isFinite(parsedWeight) && parsedWeight >= 0.1 && parsedWeight <= 30;

  let estimatedCharge = 0;
  if (isValidWeight) {
    let raw = 50 + 20 * parsedWeight;
    if (serviceType === "express") {
      raw *= 1.5;
    }
    estimatedCharge = Math.round(raw);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!originHubId) {
      setError("Please select an operational origin hub.");
      return;
    }
    if (!destinationCity.trim()) {
      setError("Please enter a destination city.");
      return;
    }
    if (!isValidWeight) {
      setError("Weight must be between 0.1 and 30 kg.");
      return;
    }

    setLoading(true);
    try {
      setSuccessMessage("Parcel booking ready for API integration.");
    } catch (err) {
      setError(err.message || "Failed to book parcel.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: "560px", margin: "0 auto" }}>
      <div className="page-header">
        <h2>Book a Parcel</h2>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="originHub">Origin Hub</label>
          <select
            id="originHub"
            className="form-control"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            required
          >
            <option value="">-- Select Origin Hub --</option>
            {hubs.map((hub) => (
              <option
                key={hub._id}
                value={hub._id}
                disabled={!hub.isOperational}
              >
                {hub.name} ({hub.city})
                {!hub.isOperational ? " - Non-Operational" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="destinationCity">Destination City</label>
          <input
            id="destinationCity"
            type="text"
            className="form-control"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Surat"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="weightKg">Weight (kg) [0.1 - 30]</label>
          <input
            id="weightKg"
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            className="form-control"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="serviceType">Service Type</label>
          <select
            id="serviceType"
            className="form-control"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            <option value="standard">Standard</option>
            <option value="express">Express (1.5x)</option>
          </select>
        </div>

        <div className="estimate-box">
          Estimated charge: ₹{isValidWeight ? estimatedCharge : "___"}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%" }}
          disabled={loading}
        >
          {loading ? "Booking Parcel..." : "Book Parcel"}
        </button>
      </form>
    </div>
  );
};

export default BookParcelPage;
