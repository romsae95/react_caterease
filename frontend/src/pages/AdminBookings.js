import { useEffect, useState } from "react";
import axios from "axios";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ package_id: "", date: "", time: "", location: "", pax: "" });

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get("http://127.0.0.1:5000/admin/bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(response.data);
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to load bookings");
    }
  };

  const handleDelete = async (bookingId) => {
    if (!window.confirm("Delete this booking?")) return;
    const token = localStorage.getItem("token");
    try {
      const response = await axios.delete(`http://127.0.0.1:5000/admin/bookings/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsError(false);
      setMessage(response.data.message);
      fetchBookings();
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to delete booking");
    }
  };

  const handleEdit = (booking) => {
    setEditingId(booking.id);
    setForm({ package_id: booking.package_id, date: booking.date, time: booking.time, location: booking.location, pax: booking.pax });
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleUpdate = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      const response = await axios.put(`http://127.0.0.1:5000/admin/bookings/${editingId}`, form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsError(false);
      setMessage(response.data.message);
      setEditingId(null);
      setForm({ package_id: "", date: "", time: "", location: "", pax: "" });
      fetchBookings();
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to update booking");
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" }) : d;

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Booking <span>Management</span></h2>
        <p className="page-subtitle">View, edit, and manage all customer bookings</p>
      </div>

      {message && (
        <div className={`message ${isError ? "message-error" : "message-success"}`}>
          {isError ? "⚠️" : "✅"} {message}
        </div>
      )}

      {/* Edit Form */}
      {editingId && (
        <div className="panel">
          <h3>✏️ Editing Booking #{editingId}</h3>
          <form onSubmit={handleUpdate}>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input type="date" name="date" value={form.date} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Time</label>
                <input type="time" name="time" value={form.time} onChange={handleChange} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Location</label>
                <input type="text" name="location" placeholder="Event location" value={form.location} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Pax</label>
                <input type="number" name="pax" placeholder="Number of pax" value={form.pax} onChange={handleChange} min="1" required />
              </div>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button type="submit" className="btn btn-primary">Save Changes →</button>
              <button type="button" className="btn btn-secondary" onClick={() => setEditingId(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Bookings Table */}
      <div className="panel">
        <h3>📋 All Bookings ({bookings.length})</h3>

        {bookings.length === 0 ? (
          <div className="empty-state" style={{ padding: "32px" }}>
            <div className="empty-icon">📋</div>
            <p>No bookings found.</p>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Package</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Location</th>
                  <th>Pax</th>
                  <th>Total (RM)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>#{booking.id}</td>
                    <td><strong>{booking.user_name}</strong></td>
                    <td>{booking.package_name}</td>
                    <td>{formatDate(booking.date)}</td>
                    <td>{booking.time}</td>
                    <td>{booking.location}</td>
                    <td>{booking.pax}</td>
                    <td style={{ color: "var(--color-accent)", fontWeight: 600 }}>{booking.total_price}</td>
                    <td>
                      <div className="td-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(booking)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(booking.id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminBookings;