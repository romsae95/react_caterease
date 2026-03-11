import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AdminLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://127.0.0.1:5000/admin/login", form);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("admin", JSON.stringify(response.data.admin));
      localStorage.setItem("role", "admin");
      setIsError(false);
      setMessage(response.data.message || "Welcome, Admin!");
      setTimeout(() => navigate("/admin/packages"), 800);
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Admin login failed");
    }
  };

  return (
    <div className="form-card">
      <h2>Admin Portal</h2>
      <p className="form-subtitle">Sign in to manage your catering business</p>

      {message && (
        <div className={`message ${isError ? "message-error" : "message-success"}`}>
          {isError ? "⚠️" : "✅"} {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Admin Email</label>
          <input type="email" name="email" placeholder="admin@caterease.com" value={form.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" name="password" placeholder="••••••••" value={form.password} onChange={handleChange} required />
        </div>
        <button type="submit" className="btn btn-primary btn-full">Sign In as Admin →</button>
      </form>
    </div>
  );
}

export default AdminLogin;