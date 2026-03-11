import { useEffect, useState } from "react";
import axios from "axios";

function AdminPackages() {
  const [packages, setPackages] = useState([]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", price_per_pax: "", image: "" });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", description: "", price_per_pax: "", image: "" });

  useEffect(() => { fetchPackages(); }, []);

  const fetchPackages = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:5000/packages");
      setPackages(response.data);
    } catch { setMessage("Failed to load packages"); setIsError(true); }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  const handleAddPackage = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      const response = await axios.post("http://127.0.0.1:5000/packages", form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsError(false);
      setMessage(response.data.message);
      setForm({ name: "", description: "", price_per_pax: "", image: "" });
      fetchPackages();
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to add package");
    }
  };

  const handleEditClick = (pkg) => {
    setEditingId(pkg.id);
    setEditForm({ name: pkg.name, description: pkg.description, price_per_pax: pkg.price_per_pax, image: pkg.image || "" });
  };

  const handleUpdatePackage = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      const response = await axios.put(`http://127.0.0.1:5000/admin/packages/${editingId}`, editForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsError(false);
      setMessage(response.data.message);
      setEditingId(null);
      fetchPackages();
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to update package");
    }
  };

  const handleDeletePackage = async (packageId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.delete(`http://127.0.0.1:5000/admin/packages/${packageId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsError(false);
      setMessage(response.data.message);
      fetchPackages();
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to delete package");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Package <span>Management</span></h2>
        <p className="page-subtitle">Create and manage catering packages for your customers</p>
      </div>

      {message && (
        <div className={`message ${isError ? "message-error" : "message-success"}`}>
          {isError ? "⚠️" : "✅"} {message}
        </div>
      )}

      {/* Add Package Form */}
      <div className="panel">
        <h3>➕ Add New Package</h3>
        <form onSubmit={handleAddPackage}>
          <div className="form-row">
            <div className="form-group">
              <label>Package Name</label>
              <input type="text" name="name" placeholder="e.g. Premium Wedding Package" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Price Per Pax (RM)</label>
              <input type="number" name="price_per_pax" placeholder="e.g. 45" value={form.price_per_pax} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea name="description" placeholder="Describe what's included in this package..." value={form.description} onChange={handleChange} rows="3" required />
          </div>
          <div className="form-group">
            <label>Image Filename or URL (optional)</label>
            <input type="text" name="image" placeholder="image.jpg or https://..." value={form.image} onChange={handleChange} />
          </div>
          <button type="submit" className="btn btn-primary">Add Package →</button>
        </form>
      </div>

      {/* Inline Edit Form */}
      {editingId && (
        <div className="panel" style={{ borderColor: "var(--color-border-glow)" }}>
          <h3>✏️ Editing Package #{editingId}</h3>
          <form onSubmit={handleUpdatePackage}>
            <div className="form-row">
              <div className="form-group">
                <label>Package Name</label>
                <input type="text" name="name" value={editForm.name} onChange={handleEditChange} required />
              </div>
              <div className="form-group">
                <label>Price Per Pax (RM)</label>
                <input type="number" name="price_per_pax" value={editForm.price_per_pax} onChange={handleEditChange} required />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea name="description" value={editForm.description} onChange={handleEditChange} rows="3" required />
            </div>
            <div className="form-group">
              <label>Image Filename or URL</label>
              <input type="text" name="image" value={editForm.image} onChange={handleEditChange} />
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button type="submit" className="btn btn-primary">Save Changes →</button>
              <button type="button" className="btn btn-secondary" onClick={() => setEditingId(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Packages Table */}
      <div className="panel">
        <h3>📦 All Packages ({packages.length})</h3>
        {packages.length === 0 ? (
          <div className="empty-state" style={{ padding: "32px" }}>
            <div className="empty-icon">📦</div>
            <p>No packages yet. Add your first one above!</p>
          </div>
        ) : (
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Price / Pax</th>
                  <th>Image</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.id}>
                    <td><strong>{pkg.name}</strong></td>
                    <td style={{ maxWidth: 240 }}>{pkg.description}</td>
                    <td style={{ color: "var(--color-accent)", fontWeight: 600 }}>RM {pkg.price_per_pax}</td>
                    <td style={{ color: "var(--color-text-muted)", fontSize: "0.82rem" }}>{pkg.image || "—"}</td>
                    <td>
                      <div className="td-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => handleEditClick(pkg)}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeletePackage(pkg.id)}>🗑 Delete</button>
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

export default AdminPackages;