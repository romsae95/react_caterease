import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AdminSignup() {
  const [form, setForm] = useState({ name: "", email: "", password: "", secret_code: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://127.0.0.1:5000/admin/signup", form);
      setIsError(false);
      setMessage(response.data.message || "Admin account created!");
      setTimeout(() => navigate("/admin/login"), 900);
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Admin signup failed");
    }
  };

  return (
    <div className="form-card">
      <h2>Admin Registration</h2>
      <p className="form-subtitle">Create an administrator account for CaterEase</p>

      {message && (
        <div className={`message ${isError ? "message-error" : "message-success"}`}>
          {isError ? "⚠️" : "✅"} {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>
          <input type="text" name="name" placeholder="Admin full name" value={form.name} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input type="email" name="email" placeholder="admin@caterease.com" value={form.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" name="password" placeholder="Choose a strong password" value={form.password} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Secret Code</label>
          <input type="text" name="secret_code" placeholder="Admin secret code" value={form.secret_code} onChange={handleChange} required />
        </div>
        <button type="submit" className="btn btn-primary btn-full">Create Admin Account →</button>
      </form>
    </div>
  );
}

export default AdminSignup;