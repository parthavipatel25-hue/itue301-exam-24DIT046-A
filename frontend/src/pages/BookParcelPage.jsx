
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config/api";

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    originHubId: "",
    destinationCity: "",
    weightKg: "",
    serviceType: "standard",
  });

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchHubs = async () => {
      try {
        const response = await fetch(`${API_URL}/api/v1/hubs`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Unable to load hubs.");
        }
        const data = await response.json();
        setHubs(data.hubs || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to load origin hubs. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setHubsLoading(false);
        }
      }
    };

    fetchHubs();

    return () => {
      controller.abort();
    };
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Derive live estimated charge during render (authoritative charge is computed by backend)
  const numericWeight = Number(form.weightKg);
  const baseCharge = numericWeight > 0 ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = Math.round(
    form.serviceType === "express" ? baseCharge * 1.5 : baseCharge
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) {
      return;
    }

    setMessage("");
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId: form.originHubId.trim(),
          destinationCity: form.destinationCity.trim(),
          weightKg: Number(form.weightKg),
          serviceType: form.serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      let data = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(data.message || "Parcel booking failed");
      }

      const trackingId = data.parcel?.trackingId || data.trackingId;
      if (!trackingId) {
        throw new Error("Booking response did not include a tracking ID.");
      }

      setMessage(`Parcel booked! Tracking ID: ${trackingId}`);

      setForm({
        originHubId: "",
        destinationCity: "",
        weightKg: "",
        serviceType: "standard",
      });
    } catch (err) {
      setError(err.message || "Unable to book parcel. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>Book Your Parcel</h1>
          <p>Send your packages safely with SwiftParcel.</p>
        </div>
      </div>

      <div className="booking-layout">
        <div className="booking-card">
          <h2>Shipment Details</h2>
          <p className="section-description">
            Enter the shipment origin, destination, weight, and service type.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="originHubId">Origin Hub</label>
                <select
                  id="originHubId"
                  name="originHubId"
                  value={form.originHubId}
                  onChange={handleChange}
                  disabled={hubsLoading}
                  required
                >
                  <option value="">
                    {hubsLoading ? "Loading hubs..." : "Select origin hub"}
                  </option>
                  {hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} ({hub.city})
                      {hub.isOperational ? "" : " - Unavailable"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="destinationCity">Destination City</label>
                <input
                  id="destinationCity"
                  name="destinationCity"
                  placeholder="Enter destination city"
                  value={form.destinationCity}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="weightKg">Weight (kg)</label>
                <input
                  id="weightKg"
                  type="number"
                  name="weightKg"
                  min="0.1"
                  step="0.1"
                  placeholder="e.g. 2.5"
                  value={form.weightKg}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="serviceType">Service Type</label>
                <select
                  id="serviceType"
                  name="serviceType"
                  value={form.serviceType}
                  onChange={handleChange}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="booking-submit"
              disabled={submitting}
            >
              {submitting ? "Booking Parcel..." : "Book Parcel →"}
            </button>
          </form>

          {message && <p className="success-message">{message}</p>}
          {error && <p className="error-message">{error}</p>}
        </div>

        <div className="charge-card">
          <div className="charge-icon">📦</div>
          <h3>Delivery Estimate</h3>
          <p>Estimated charge: ₹{estimatedCharge}</p>

          <div className="charge-amount">
            ₹{estimatedCharge}
          </div>

          <div className="charge-divider"></div>

          <div className="charge-detail">
            <span>Base charge</span>
            <strong>₹50</strong>
          </div>

          <div className="charge-detail">
            <span>Weight charge</span>
            <strong>₹{numericWeight > 0 ? Math.round(20 * numericWeight) : 0}</strong>
          </div>

          <div className="charge-detail">
            <span>Service type</span>
            <strong>
              {form.serviceType === "express" ? "Express (1.5x)" : "Standard"}
            </strong>
          </div>

          <div className="charge-note">
            * Final charges are calculated by the server.
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookParcelPage;
