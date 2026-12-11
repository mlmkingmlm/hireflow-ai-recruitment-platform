
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Workflow, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid min-vh-100 bg-light">
      <div className="row min-vh-100">
        <div className="col-lg-6 d-none d-lg-flex bg-dark text-white justify-content-center align-items-center p-5">
          <div className="text-center">
            <Workflow size={55} className="text-primary mb-4" />
            <h1 className="fw-bold">HireFlow AI</h1>
            <p className="text-white-50 mt-3">
              Smarter recruitment. Better hiring decisions.
            </p>
          </div>
        </div>

        <div className="col-12 col-lg-6 d-flex align-items-center justify-content-center p-4">
          <div className="card border-0 shadow-sm w-100" style={{ maxWidth: 430 }}>
            <div className="card-body p-4 p-md-5">
              <div className="d-lg-none text-center mb-4">
                <Workflow size={35} className="text-primary" />
                <h4 className="fw-bold mt-2">HireFlow AI</h4>
              </div>

              <h3 className="fw-bold mb-2">Welcome back!</h3>
              <p className="text-secondary small mb-4">
                Sign in to access your recruitment workspace.
              </p>

              {error && (
                <div className="alert alert-danger py-2 small">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold">
                    Password
                  </label>

                  <div className="input-group">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      className="form-control"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign In"}
                </button>
              </form>

              <p className="text-center text-secondary small mt-4 mb-0">
                Don't have an account?{" "}
                <Link to="/register" className="text-decoration-none fw-semibold">
                  Create account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
