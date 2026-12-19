import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api/client";

const EMPTY = { name: "", email: "", password: "", height: "", weight: "", goal: "" };

function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(EMPTY);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      return setError("Name, email and password are required");
    }
    if (formData.password.length < 6) return setError("Password must be at least 6 characters");
    setSubmitting(true);
    setError("");
    try {
      await signup(formData);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Signup failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-box" onSubmit={handleSubmit} noValidate>
        <h1>Create Account</h1>

        {error && <p className="form-error" role="alert">{error}</p>}

        <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} />
        <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} autoComplete="email" />
        <input type="password" name="password" placeholder="Password (min 6 characters)" value={formData.password} onChange={handleChange} autoComplete="new-password" />
        <input type="number" name="height" placeholder="Height (cm)" value={formData.height} onChange={handleChange} />
        <input type="number" name="weight" placeholder="Weight (kg)" value={formData.weight} onChange={handleChange} />
        <input type="text" name="goal" placeholder="Fitness Goal" value={formData.goal} onChange={handleChange} />

        <button type="submit" disabled={submitting}>{submitting ? "Creating..." : "Create Account"}</button>

        <p>
          Already have an account?
          <Link to="/login"> Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;
