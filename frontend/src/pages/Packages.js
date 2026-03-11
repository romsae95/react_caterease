import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function Packages() {
  const [packages, setPackages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/packages");
      setPackages(response.data);
    } catch (error) {
      setMessage("Failed to load packages");
    } finally {
      setLoading(false);
    }
  };

  const toggleDetails = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const renderStars = (avg) => {
    const filled = Math.round(avg || 0);
    return "★".repeat(filled) + "☆".repeat(5 - filled);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        Loading packages…
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Catering <span>Packages</span></h2>
        <p className="page-subtitle">Browse our curated selection of catering packages for every occasion</p>
      </div>

      {message && <div className="message message-error">⚠️ {message}</div>}

      {packages.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🍽️</div>
          <p>No packages available at the moment.</p>
        </div>
      ) : (
        <div className="card-grid">
          {packages.map((pkg) => {
            const isExpanded = expandedId === pkg.id;
            return (
              <div className="card" key={pkg.id} style={{ cursor: "default" }}>
                <div className="card-badge">Catering Package</div>
                <h3>{pkg.name}</h3>
                <div className="card-price">
                  RM {pkg.price_per_pax}
                  <span style={{ fontSize: "0.85rem", fontWeight: 400, color: "var(--color-text-muted)" }}> / pax</span>
                </div>

                {/* Collapsed hint */}
                {!isExpanded && (
                  <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", fontStyle: "italic", marginBottom: 16 }}>
                    Click "View Details" to know more
                  </p>
                )}

                {/* Expanded details */}
                {isExpanded && (
                  <div style={{ marginBottom: 16 }}>
                    <div className="card-stars">{renderStars(pkg.average_rating)}</div>
                    <p style={{ color: "var(--color-text-label)", marginBottom: 8, lineHeight: 1.6 }}>
                      {pkg.description}
                    </p>
                  </div>
                )}

                <div className="card-actions">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => toggleDetails(pkg.id)}
                  >
                    {isExpanded ? "▲ Hide Details" : "▼ View Details"}
                  </button>

                  {isExpanded && (
                    <Link to={`/book/${pkg.id}`} className="btn btn-primary btn-sm">
                      Book Now
                    </Link>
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

export default Packages;