
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ParcelCard from "../components/ParcelCard";
import { API_URL } from "../config/api";

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!token) {
      return;
    }

    const controller = new AbortController();

    const fetchParcels = async () => {
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        if (response.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load your parcels. Please try again.");
        }

        const data = await response.json();
        setParcels(data.parcels || []);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        setError("Unable to load your parcels. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchParcels();

    return () => {
      controller.abort();
    };
  }, [token, logout, navigate]);

  const cancelParcel = async (trackingId) => {
    // ParcelCard passes trackingId; backend PATCH endpoint expects MongoDB _id
    const targetParcel = parcels.find(
      (parcel) => parcel.trackingId === trackingId
    );

    if (!targetParcel?._id) {
      setError("Unable to cancel parcel: parcel ID not found.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/v1/parcels/${targetParcel._id}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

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
        throw new Error(data.message || "Unable to cancel parcel.");
      }

      const updatedParcel = data.parcel || data;

      setParcels((previousParcels) =>
        previousParcels.map((parcel) =>
          parcel._id === targetParcel._id || parcel.trackingId === trackingId
            ? {
                ...parcel,
                ...updatedParcel,
                status: updatedParcel.status || "cancelled",
              }
            : parcel
        )
      );

      setError("");
    } catch (err) {
      setError(err.message || "Unable to cancel parcel. Please try again.");
    }
  };

  // Derived client-side filter; never triggers another API call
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
          <option value="all">All</option>
          <option value="booked">booked</option>
          <option value="in-transit">in-transit</option>
          <option value="out-for-delivery">out-for-delivery</option>
          <option value="delivered">delivered</option>
          <option value="cancelled">cancelled</option>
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
