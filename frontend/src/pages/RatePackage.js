import { useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

function RatePackage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ rating: 0, comment: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleStarClick = (star) => setForm({ ...form, rating: star });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) { setIsError(true); setMessage("Please select a star rating."); return; }
    const token = localStorage.getItem("token");
    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/ratings",
        { package_id: id, rating: form.rating, comment: form.comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsError(false);
      setMessage(response.data.message || "Rating submitted!");
      setTimeout(() => navigate(`/packages/${id}`), 1000);
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to submit rating");
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: "0 auto" }}>
      <div className="form-card">
        <h2>Rate This Package</h2>
        <p className="form-subtitle">Share your experience and help others choose</p>

        {message && (
          <div className={`message ${isError ? "message-error" : "message-success"}`}>
            {isError ? "⚠️" : "✅"} {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Your Rating</label>
            <div className="star-input">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={star <= form.rating ? "active" : ""}
                  onClick={() => handleStarClick(star)}
                  title={`${star} star${star > 1 ? "s" : ""}`}
                >
                  ★
                </span>
              ))}
            </div>
            {form.rating > 0 && (
              <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: -8 }}>
                {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][form.rating]} — {form.rating}/5
              </p>
            )}
          </div>

          <div className="form-group">
            <label>Your Comment (optional)</label>
            <textarea
              name="comment"
              placeholder="Tell us about your experience with this package..."
              value={form.comment}
              onChange={handleChange}
              rows="4"
            />
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Submit Review ⭐</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RatePackage;