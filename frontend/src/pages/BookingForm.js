import { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

function BookingForm() {
  const { id } = useParams();
  const [pkg, setPkg] = useState(null);
  const [form, setForm] = useState({ date: "", time: "", location: "", pax: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    fetchPackageDetails();
  }, []);

  const fetchPackageDetails = async () => {
    try {
      const response = await axios.get(`http://127.0.0.1:5000/packages/${id}`);
      setPkg(response.data);
    } catch (error) {
      setMessage("Failed to load package");
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const calculateTotal = () => {
    if (!pkg || !form.pax) return "—";
    return (Number(pkg.price_per_pax) * Number(form.pax)).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/bookings",
        { package_id: id, date: form.date, time: form.time, location: form.location, pax: form.pax },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsError(false);
      setMessage(response.data.message || "Booking confirmed!");
      setForm({ date: "", time: "", location: "", pax: "" });
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Booking failed");
    }
  };

  if (!pkg) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        Loading package…
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <div className="form-card">
        <h2>Book Package</h2>
        <p className="form-subtitle">Booking: <strong style={{ color: "var(--color-primary)" }}>{pkg.name}</strong></p>

        <div className="card" style={{ marginBottom: 24, transform: "none" }}>
          <p><strong>Price per Pax:</strong></p>
          <div className="card-price" style={{ margin: "4px 0 0" }}>RM {pkg.price_per_pax}</div>
        </div>

        {message && (
          <div className={`message ${isError ? "message-error" : "message-success"}`}>
            {isError ? "⚠️" : "✅"} {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Event Date</label>
              <input type="date" name="date" value={form.date} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Event Time</label>
              <input type="time" name="time" value={form.time} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label>Event Location</label>
            <input type="text" name="location" placeholder="e.g. Dewan Serba Guna, KL" value={form.location} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Number of Pax</label>
            <input type="number" name="pax" placeholder="e.g. 100" value={form.pax} onChange={handleChange} min="1" required />
          </div>

          <div className="panel" style={{ marginBottom: 20, borderColor: "rgba(232,139,66,0.2)" }}>
            <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px" }}>Estimated Total</p>
            <div className="card-price" style={{ margin: "6px 0 0" }}>RM {calculateTotal()}</div>
          </div>

          <button type="submit" className="btn btn-primary btn-full">Confirm Booking 🎉</button>
        </form>
      </div>
    </div>
  );
}

export default BookingForm;