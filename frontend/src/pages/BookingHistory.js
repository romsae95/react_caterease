import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [userRatings, setUserRatings] = useState({}); // { package_id: rating_value }
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    try {
      const response = await axios.get("http://127.0.0.1:5000/bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const bookingData = response.data;
      setBookings(bookingData);

      // Fetch ratings for each unique package to check if user already rated
      const uniquePackageIds = [...new Set(bookingData.map((b) => b.package_id))];
      const ratingsMap = {};

      await Promise.all(
        uniquePackageIds.map(async (pkgId) => {
          try {
            const res = await axios.get(`http://127.0.0.1:5000/packages/${pkgId}/ratings`);
            const myRating = res.data.find((r) => r.user_id === user.id);
            if (myRating) {
              ratingsMap[pkgId] = myRating.rating;
            }
          } catch {
            // ignore per-package errors
          }
        })
      );

      setUserRatings(ratingsMap);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load booking history");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (bookingId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.delete(`http://127.0.0.1:5000/bookings/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage(response.data.message);
      fetchBookings();
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to delete booking");
    }
  };

  const renderStars = (rating) => {
    return (
      <span style={{
        fontSize: "1rem",
        letterSpacing: "2px",
        color: "var(--color-accent)"
      }}>
        {"★".repeat(rating)}
        <span style={{ color: "#3d3530" }}>{"★".repeat(5 - rating)}</span>
      </span>
    );
  };

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString("en-MY", { day: "numeric", month: "long", year: "numeric" }) : d;

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        Loading bookings…
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">My <span>Bookings</span></h2>
        <p className="page-subtitle">View and manage your catering reservations</p>
      </div>

      {message && <div className="message message-info">ℹ️ {message}</div>}

      {bookings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>You have no bookings yet.</p>
          <Link to="/packages" className="btn btn-primary" style={{ marginTop: 16 }}>Browse Packages</Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {bookings.map((booking) => {
            const alreadyRated = userRatings[booking.package_id];
            return (
              <div className="card" key={booking.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                  <div>
                    <div className="card-badge">Booking #{booking.id}</div>
                    <h3 style={{ margin: "8px 0 6px" }}>{booking.package_name}</h3>
                  </div>
                  <div className="card-price" style={{ margin: 0 }}>RM {booking.total_price}</div>
                </div>

                <div className="detail-meta" style={{ margin: "12px 0" }}>
                  <span className="meta-chip">📅 {formatDate(booking.date)}</span>
                  <span className="meta-chip">🕒 {booking.time}</span>
                  <span className="meta-chip">📍 {booking.location}</span>
                  <span className="meta-chip">👥 {booking.pax} pax</span>
                </div>

                <div className="card-actions">
                  <Link to={`/bookings/edit/${booking.id}`} className="btn btn-secondary btn-sm">✏️ Edit</Link>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(booking.id)}>🗑 Cancel</button>

                  {alreadyRated ? (
                    // Already rated — show stars, no link
                    <span style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "6px 14px",
                      background: "rgba(245,194,122,0.1)",
                      border: "1px solid rgba(245,194,122,0.25)",
                      borderRadius: "var(--radius-sm)",
                      fontSize: "0.8rem",
                      color: "var(--color-text-muted)"
                    }}>
                      {renderStars(alreadyRated)}
                      <span>Your rating</span>
                    </span>
                  ) : (
                    // Not yet rated — show Rate button
                    <Link to={`/rate/${booking.package_id}`} className="btn btn-primary btn-sm">⭐ Rate</Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default BookingHistory;