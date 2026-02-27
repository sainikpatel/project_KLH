import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav style={{
      height: "70px",
      background: "linear-gradient(90deg, #111827, #1f2937)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 40px",
      color: "white",
      boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
    }}>
      <h2 style={{ fontWeight: 600 }}>AI Training Bot</h2>

      <div style={{ display: "flex", gap: "25px", fontSize: "14px" }}>
        <Link to="/" style={{ color: "#e5e7eb" }}>Chat</Link>
        <Link to="/quiz" style={{ color: "#e5e7eb" }}>Quiz</Link>
        <Link to="/dashboard" style={{ color: "#e5e7eb" }}>Dashboard</Link>
        <Link to="/manager" style={{ color: "#e5e7eb" }}>Manager</Link>
        <Link to="/upload" style={{ color: "#e5e7eb" }}>Upload</Link>
      </div>
    </nav>
  );
}