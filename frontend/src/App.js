import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import AdminSignup from "./pages/AdminSignup";
import AdminLogin from "./pages/AdminLogin";
import Packages from "./pages/Packages";
import PackageDetails from "./pages/PackageDetails";
import BookingForm from "./pages/BookingForm";
import BookingHistory from "./pages/BookingHistory";
import EditBooking from "./pages/EditBooking";
import RatePackage from "./pages/RatePackage";
import AdminPackages from "./pages/AdminPackages";
import AdminBookings from "./pages/AdminBookings";
import AdminReports from "./pages/AdminReports";
import "./index.css";

function Navbar() {
  const navigate = useNavigate();
  useLocation(); // re-render Navbar on every route change so localStorage is re-read
  const role = localStorage.getItem("role");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("admin");
    localStorage.removeItem("role");
    navigate("/login");
    window.location.reload();
  };

  return (
    <nav className="navbar">
      <Link to="/packages" className="navbar-brand">CaterEase</Link>

      <div className="navbar-links">
        <Link to="/packages">Packages</Link>

        {!role && (
          <>
            <Link to="/signup">Sign Up</Link>
            <Link to="/login">Login</Link>
            <Link to="/admin/signup">Admin Sign Up</Link>
            <Link to="/admin/login">Admin Login</Link>
          </>
        )}

        {role === "user" && (
          <>
            <Link to="/bookings">My Bookings</Link>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </>
        )}

        {role === "admin" && (
          <>
            <Link to="/admin/packages">Manage Packages</Link>
            <Link to="/admin/bookings">Manage Bookings</Link>
            <Link to="/admin/reports">Reports</Link>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <Navbar />
      <div className="app-wrapper">
        <Routes>
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin/signup" element={<AdminSignup />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/:id" element={<PackageDetails />} />
          <Route path="/book/:id" element={<BookingForm />} />
          <Route path="/bookings" element={<BookingHistory />} />
          <Route path="/bookings/edit/:id" element={<EditBooking />} />
          <Route path="/rate/:id" element={<RatePackage />} />
          <Route path="/admin/packages" element={<AdminPackages />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
          <Route path="/admin/reports" element={<AdminReports />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
