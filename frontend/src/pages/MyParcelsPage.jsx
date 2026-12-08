
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ParcelCard from "../components/ParcelCard";

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetchParcels = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/v1/parcels/my",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load parcels");
        }

        setParcels(data.parcels || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchParcels();
  }, [token, logout, navigate]);

  const cancelParcel = async (trackingId) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/v1/parcels/${trackingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed");
      }

      setParcels((previousParcels) =>
        previousParcels.map((parcel) =>
          parcel.trackingId === trackingId
            ? { ...parcel, status: "cancelled" }
            : parcel
        )
      );

      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredParcels =
    filter === "all"
      ? parcels
      : parcels.filter((parcel) => parcel.status === filter);

  if (loading) {
    return (
      <div className="page-container">
        <p>Loading parcels...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <h1>My Parcels</h1>
          <p>Track and manage all your deliveries.</p>
        </div>

        <select
          className="filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Parcels</option>
          <option value="booked">Booked</option>
          <option value="in-transit">In Transit</option>
          <option value="out-for-delivery">Out for Delivery</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && <p className="error-message">{error}</p>}

      {filteredParcels.length === 0 ? (
        <div className="empty-state">
          <div>📦</div>
          <h3>No parcels found</h3>
          <p>Your parcel bookings will appear here.</p>
        </div>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel.trackingId || parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={cancelParcel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyParcelsPage;
