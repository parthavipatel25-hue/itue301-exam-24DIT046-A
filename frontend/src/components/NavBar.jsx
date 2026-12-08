
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <span className="brand-icon">S</span>
        SwiftParcel
      </Link>

      <div className="nav-links">
        {token && (
          <>
            <Link to="/book">Book Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}

        {token && role === "agent" && (
          <Link to="/agent">Agent Panel</Link>
        )}

        {token ? (
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <Link to="/" className="login-nav-btn">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
