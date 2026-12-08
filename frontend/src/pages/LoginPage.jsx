import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginUser, registerUser } from "../services/api";

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (token) {
      navigate(role === "agent" ? "/agent" : "/my-parcels", { replace: true });
    }
  }, [token, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    if (isRegister && !name.trim()) {
      setError("Name is required for registration.");
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await registerUser({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim() || undefined,
        });
        setSuccessMsg("Registration successful! You can now log in.");
        setIsRegister(false);
        setPassword("");
      } else {
        const data = await loginUser({
          email: email.trim(),
          password,
        });
        login(data.token, data.customer);
        navigate(
          data.customer.role === "agent" ? "/agent" : "/my-parcels",
          { replace: true }
        );
      }
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card auth-card">
      <div className="page-header" style={{ marginBottom: "1rem" }}>
        <h2>{isRegister ? "Create Customer Account" : "Sign In to SwiftParcel"}</h2>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <form onSubmit={handleSubmit}>
        {isRegister && (
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />
        </div>

        {isRegister && (
          <div className="form-group">
            <label htmlFor="phone">Phone Number (Optional)</label>
            <input
              id="phone"
              type="tel"
              className="form-control"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
            />
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: "100%", marginTop: "0.5rem" }}
          disabled={loading}
        >
          {loading ? "Please wait..." : isRegister ? "Register" : "Login"}
        </button>
      </form>

      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        {isRegister ? (
          <span>
            Already have an account?{" "}
            <button
              type="button"
              className="btn-link"
              onClick={() => {
                setIsRegister(false);
                setError("");
                setSuccessMsg("");
              }}
            >
              Login here
            </button>
          </span>
        ) : (
          <span>
            New to SwiftParcel?{" "}
            <button
              type="button"
              className="btn-link"
              onClick={() => {
                setIsRegister(true);
                setError("");
                setSuccessMsg("");
              }}
            >
              Register as Customer
            </button>
          </span>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
