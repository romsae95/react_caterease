import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://127.0.0.1:5000/signup", form);
      setIsError(false);
      setMessage(response.data.message || "Account created!");
      setTimeout(() => navigate("/login"), 900);
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="form-card">
      <h2>Create Account</h2>
      <p className="form-subtitle">Join CaterEase and start booking today</p>

      {message && (
        <div className={`message ${isError ? "message-error" : "message-success"}`}>
          {isError ? "⚠️" : "✅"} {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name</label>
          <input type="text" name="name" placeholder="Your full name" value={form.name} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Email Address</label>
          <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" name="password" placeholder="Choose a strong password" value={form.password} onChange={handleChange} required />
        </div>
        <button type="submit" className="btn btn-primary btn-full">Create Account →</button>
      </form>
    </div>
  );
}

export default Signup;