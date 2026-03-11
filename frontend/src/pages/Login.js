import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://127.0.0.1:5000/login", form);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      localStorage.setItem("role", "user");
      setIsError(false);
      setMessage(response.data.message || "Login successful!");
      setTimeout(() => navigate("/packages"), 800);
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="form-card">
      <h2>Welcome Back</h2>
      <p className="form-subtitle">Sign in to your CaterEase account</p>

      {message && (
        <div className={`message ${isError ? "message-error" : "message-success"}`}>
          {isError ? "⚠️" : "✅"} {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email Address</label>
          <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} required />
        </div>
        <button type="submit" className="btn btn-primary btn-full">Sign In →</button>
      </form>
    </div>
  );
}

export default Login;