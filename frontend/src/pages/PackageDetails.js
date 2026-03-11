import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

function PackageDetails() {
  const { id } = useParams();
  const [pkg, setPkg] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchPackageDetails();
    fetchRatings();
  }, []);

  const fetchPackageDetails = async () => {
    try {
      const response = await axios.get(`http://127.0.0.1:5000/packages/${id}`);
      setPkg(response.data);
    } catch (error) {
      setMessage("Failed to load package details");
    }
  };

  const fetchRatings = async () => {
    try {
      const response = await axios.get(`http://127.0.0.1:5000/packages/${id}/ratings`);
      setRatings(response.data);
    } catch (error) {
      setMessage("Failed to load ratings");
    }
  };

  const renderStars = (val) => {
    const filled = Math.round(val || 0);
    return "★".repeat(filled) + "☆".repeat(5 - filled);
  };

  if (message) return <div className="message message-error">⚠️ {message}</div>;

  if (!pkg) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        Loading package details…
      </div>
    );
  }

  return (
    <div>
      <div className="detail-hero">
        <div className="detail-hero-info">
          <div className="card-badge">Catering Package</div>
          <h2>{pkg.name}</h2>
          <div className="card-stars" style={{ fontSize: "1.3rem" }}>{renderStars(pkg.average_rating)}</div>
          <div className="detail-meta">
            <span className="meta-chip">⭐ {pkg.average_rating ?? "N/A"} / 5</span>
            <span className="meta-chip">📝 {pkg.total_ratings} reviews</span>
          </div>
          <p style={{ color: "var(--color-text-label)", marginBottom: "20px", lineHeight: 1.7 }}>{pkg.description}</p>
          <div className="card-price">RM {pkg.price_per_pax} <span style={{ fontSize: "0.85rem", fontWeight: 400, color: "var(--color-text-muted)" }}>/ pax</span></div>

          <div style={{ display: "flex", gap: "12px", marginTop: "16px", flexWrap: "wrap" }}>
            <Link to={`/book/${pkg.id}`} className="btn btn-primary">🎉 Book This Package</Link>
            <Link to="/packages" className="btn btn-secondary">← Back</Link>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>Customer Reviews ({ratings.length})</h3>

        {ratings.length === 0 ? (
          <div className="empty-state" style={{ padding: "32px" }}>
            <div className="empty-icon">💬</div>
            <p>No reviews yet. Be the first to rate this package!</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {ratings.map((rating) => (
              <div className="card" key={rating.id} style={{ transform: "none" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
                  <div>
                    <p style={{ fontWeight: 600, color: "var(--color-text)", marginBottom: 4 }}>{rating.user_name}</p>
                    <div className="card-stars" style={{ fontSize: "0.95rem", marginBottom: 8 }}>{renderStars(rating.rating)}</div>
                  </div>
                  <span className="card-badge" style={{ whiteSpace: "nowrap" }}>{rating.rating} / 5</span>
                </div>
                {rating.comment && <p style={{ color: "var(--color-text-label)", fontStyle: "italic" }}>"{rating.comment}"</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PackageDetails;