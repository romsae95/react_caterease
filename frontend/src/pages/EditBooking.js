import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

function EditBooking() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ package_id: "", date: "", time: "", location: "", pax: "" });
  const [pricePerPax, setPricePerPax] = useState(0);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBooking();
  }, []);

  const fetchBooking = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get("http://127.0.0.1:5000/bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const booking = response.data.find((b) => String(b.id) === String(id));
      if (!booking) { setMessage("Booking not found"); return; }

      setForm({ package_id: booking.package_id, date: booking.date, time: booking.time, location: booking.location, pax: booking.pax });
      const pkgRes = await axios.get(`http://127.0.0.1:5000/packages/${booking.package_id}`);
      setPricePerPax(pkgRes.data.price_per_pax);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load booking");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const calculateTotal = () => {
    if (!form.pax || !pricePerPax) return "—";
    return (Number(form.pax) * Number(pricePerPax)).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      const response = await axios.put(`http://127.0.0.1:5000/bookings/${id}`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsError(false);
      setMessage(response.data.message);
      setTimeout(() => navigate("/bookings"), 900);
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to update booking");
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        Loading booking…
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <div className="form-card">
        <h2>Edit Booking</h2>
        <p className="form-subtitle">Update the details for booking #{id}</p>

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
            <label>Location</label>
            <input type="text" name="location" placeholder="Event Location" value={form.location} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Number of Pax</label>
            <input type="number" name="pax" placeholder="Number of pax" value={form.pax} onChange={handleChange} min="1" required />
          </div>

          <div className="panel" style={{ marginBottom: 20, borderColor: "rgba(232,139,66,0.2)" }}>
            <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: "0.8rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px" }}>Updated Total Budget</p>
            <div className="card-price" style={{ margin: "6px 0 0" }}>RM {calculateTotal()}</div>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Changes →</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate("/bookings")}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditBooking;