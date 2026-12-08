import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to={token ? (role === "agent" ? "/agent" : "/my-parcels") : "/"} className="navbar-brand">
        <span>Swift<span className="brand-accent">Parcel</span></span>
      </Link>

      <div className="navbar-links">
        {!token ? (
          <Link to="/" className="nav-link">
            Login / Register
          </Link>
        ) : (
          <>
            {role === "agent" ? (
              <Link to="/agent" className="nav-link">
                Agent Panel
              </Link>
            ) : (
              <>
                <Link to="/book" className="nav-link">
                  Book Parcel
                </Link>
                <Link to="/my-parcels" className="nav-link">
                  My Parcels
                </Link>
              </>
            )}
            <span className="nav-user">
              {customer?.name} ({role})
            </span>
            <button type="button" onClick={handleLogout} className="btn btn-outline">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
