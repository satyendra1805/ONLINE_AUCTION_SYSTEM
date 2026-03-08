// src/components/Header.js
import React from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header className="header">
      <div className="header-inner container">
        <div className="brand">
          <div className="logo">OAP</div>
          <div>
            <div className="brand-title">Online Auction Platform</div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>Seller dashboard & bidding platform</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, width: "100%" }}>
          <nav style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <Link to="/" className="nav-link">Home</Link>
            <Link to="/documentation" className="nav-link">Documentation</Link>
            <Link to="/documentation/about" className="nav-link">About</Link>
          </nav>

          {/* spacer pushes toggle to far right */}
          <div style={{ marginLeft: "auto" }}>
            <ThemeToggle small={true} />
          </div>
        </div>
      </div>
    </header>
  );
}
