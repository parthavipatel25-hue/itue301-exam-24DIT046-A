
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

function BookParcelPage() {
  const { token } = useAuth();

  const [form, setForm] = useState({
    originHub: "",
    destinationCity: "",
    weightKg: "",
    serviceType: "standard",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const numericWeight = Number(form.weightKg);
  const baseCharge = numericWeight > 0 ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = Math.round(
    form.serviceType === "express" ? baseCharge * 1.5 : baseCharge
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/v1/parcels",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...form,
            weightKg: Number(form.weightKg),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Parcel booking failed");
      }

      setMessage(
        `Parcel booked! Tracking ID: ${data.parcel.trackingId}`
      );

      setForm({
        originHub: "",
        destinationCity: "",
        weightKg: "",
        serviceType: "standard",
      });
    } catch (err) {
      setError(err.message);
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
                <label htmlFor="originHub">Origin Hub</label>
                <input
                  id="originHub"
                  name="originHub"
                  placeholder="Enter origin hub"
                  value={form.originHub}
                  onChange={handleChange}
                  required
                />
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

            <button type="submit" className="booking-submit">
              Book Parcel →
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
