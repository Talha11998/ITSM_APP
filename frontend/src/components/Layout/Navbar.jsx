import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header
      style={{
        height: "64px",
        borderBottom: "1px solid #ddd",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        background: "#fff",
      }}
    >
      <div>
        <Link to="/notifications">Notifications</Link>
        <strong>Welcome, {user?.name}</strong>
        <div style={{ fontSize: "13px", color: "#666" }}>
          {user?.role} • {user?.department}
        </div>
      </div>

      <button onClick={handleLogout}>Logout</button>
    </header>
  );
};

export default Navbar;