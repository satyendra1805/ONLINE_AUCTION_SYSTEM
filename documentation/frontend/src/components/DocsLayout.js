// src/components/DocsLayout.js
import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function DocsLayout() {
  const location = useLocation();

  const isAboutRoute =
    location.pathname === "/documentation/about" ||
    location.pathname.startsWith("/documentation/about/");

  const QuickSummary = () => (
    <div style={{ width: 280, flexShrink: 0 }}>
      <div className="info-box" style={{ marginBottom: 0 }}>
        <h4 style={{ marginTop: 0 }}>Quick Summary</h4>
        <p className="muted" style={{ margin: "6px 0 10px" }}>
          A secure auction platform with real-time bidding, admin controls and audit trails.
        </p>

        <div className="rule" />

        <div style={{ display: "grid", gap: 8, marginTop: 6 }}>
          <div><strong>Updated:</strong> November 25, 2025</div>
          <div><strong>License:</strong> CDAC</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`docs-layout ${isAboutRoute ? "about-mode" : ""}`}>
      {/* Left sidebar */}
      {!isAboutRoute && (
        <aside className="docs-aside-left">
          <Sidebar />
        </aside>
      )}

      {/* Main content */}
      <main className="docs-main">
        <div className={`container ${isAboutRoute ? "center-container" : ""}`}>
          <Outlet />
        </div>
      </main>

      {/* Right aside ONLY for About page */}
      {isAboutRoute && (
        <aside className="docs-aside-right">
          <QuickSummary />
        </aside>
      )}
    </div>
  );
}
