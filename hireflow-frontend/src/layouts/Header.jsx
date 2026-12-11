
import { Menu, Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Header = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const displayName = user?.name || "Recruiter";

  return (
    <header className="navbar bg-white border-bottom px-3 px-md-4 py-3 sticky-top">
      <div className="d-flex align-items-center gap-3">
        <button
          className="btn btn-light d-md-none"
          onClick={toggleSidebar}
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div className="d-none d-sm-flex align-items-center gap-2 bg-light rounded px-3 py-2">
          <span className="text-secondary small">
            <i className="bi bi-search" />
          </span>
          <input
            type="search"
            className="form-control form-control-sm border-0 bg-transparent shadow-none"
            placeholder="Search..."
            style={{ width: 180 }}
            aria-label="Search"
          />
        </div>
      </div>

      <div className="d-flex align-items-center gap-3">
        <button
          className="btn btn-light position-relative"
          aria-label="Notifications"
          type="button"
        >
          <Bell size={19} />
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            <span className="visually-hidden">New notifications</span>
          </span>
        </button>

        <div className="vr"></div>

        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center fw-bold"
            style={{ width: 38, height: 38 }}
          >
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div className="d-none d-sm-block">
            <div className="small fw-semibold">{displayName}</div>
            <div className="text-secondary" style={{ fontSize: 11 }}>
              {user?.role || "Recruiter"}
            </div>
          </div>

          <button
            className="btn btn-outline-danger btn-sm ms-1"
            onClick={handleLogout}
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
