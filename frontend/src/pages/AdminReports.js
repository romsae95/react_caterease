import { useState } from "react";
import axios from "axios";

function AdminReports() {
  const [form, setForm] = useState({ start_date: "", end_date: "" });
  const [reportData, setReportData] = useState([]);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const generateReport = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get(
        `http://127.0.0.1:5000/admin/reports/bookings?start_date=${form.start_date}&end_date=${form.end_date}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReportData(response.data);
      setIsError(false);
      setMessage(`Report generated: ${response.data.length} booking(s) found.`);
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || "Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get(
        `http://127.0.0.1:5000/admin/reports/bookings/excel?start_date=${form.start_date}&end_date=${form.end_date}`,
        { headers: { Authorization: `Bearer ${token}` }, responseType: "blob" }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "booking_report.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch { setIsError(true); setMessage("Failed to export Excel report"); }
  };

  const exportPdf = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get(
        `http://127.0.0.1:5000/admin/reports/bookings/pdf?start_date=${form.start_date}&end_date=${form.end_date}`,
        { headers: { Authorization: `Bearer ${token}` }, responseType: "blob" }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "booking_report.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch { setIsError(true); setMessage("Failed to export PDF report"); }
  };

  const totalRevenue = reportData.reduce((sum, item) => sum + Number(item.total_price || 0), 0).toFixed(2);
  const totalPax = reportData.reduce((sum, item) => sum + Number(item.pax || 0), 0);

  const formatDate = (d) => d ? new Date(d).toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" }) : d;

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Business <span>Reports</span></h2>
        <p className="page-subtitle">Generate and export booking reports by date range</p>
      </div>

      {/* Controls */}
      <div className="panel">
        <h3>📅 Date Range</h3>
        <div className="report-controls">
          <div className="form-group">
            <label>Start Date</label>
            <input type="date" name="start_date" value={form.start_date} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input type="date" name="end_date" value={form.end_date} onChange={handleChange} />
          </div>
          <button className="btn btn-primary" onClick={generateReport} disabled={loading}>
            {loading ? "Generating…" : "📊 Generate Report"}
          </button>
          <button className="btn btn-secondary" onClick={exportExcel}>📄 Export Excel</button>
          <button className="btn btn-secondary" onClick={exportPdf}>🗒 Export PDF</button>
        </div>
      </div>

      {message && (
        <div className={`message ${isError ? "message-error" : "message-success"}`}>
          {isError ? "⚠️" : "✅"} {message}
        </div>
      )}

      {/* Summary Stats */}
      {reportData.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
          <div className="report-stat">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{reportData.length}</div>
          </div>
          <div className="report-stat">
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value">RM {totalRevenue}</div>
          </div>
          <div className="report-stat">
            <div className="stat-label">Total Pax Served</div>
            <div className="stat-value">{totalPax}</div>
          </div>
        </div>
      )}

      {/* Report Table */}
      {reportData.length > 0 && (
        <div className="panel">
          <h3>📋 Report Results</h3>
          <div className="data-table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>User</th>
                  <th>Package</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Location</th>
                  <th>Pax</th>
                  <th>Total (RM)</th>
                </tr>
              </thead>
              <tbody>
                {reportData.map((item) => (
                  <tr key={item.booking_id}>
                    <td>#{item.booking_id}</td>
                    <td><strong>{item.user_name}</strong></td>
                    <td>{item.package_name}</td>
                    <td>{formatDate(item.date)}</td>
                    <td>{item.time}</td>
                    <td>{item.location}</td>
                    <td>{item.pax}</td>
                    <td style={{ color: "var(--color-accent)", fontWeight: 600 }}>{item.total_price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reportData.length === 0 && !loading && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>Select a date range and click "Generate Report" to see results.</p>
        </div>
      )}
    </div>
  );
}

export default AdminReports;