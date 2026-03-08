import React, { useState } from "react";
import { Link } from "react-router-dom";

export default function Sidebar() {
  const [open, setOpen] = useState("getting");

  const toggle = (section) =>
    setOpen(open === section ? null : section);

  return (
    <div className="sidebar-wrap">
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-title">Documentation</div>
        </div>

        {/* GETTING STARTED */}
        <div className="side-section">
          <div
            className="side-title clickable"
            onClick={() => toggle("getting")}
          >
            GETTING STARTED
          </div>
          {open === "getting" && (
            <ul className="side-list">
              <li className="side-item">
                <Link to="/documentation">Introduction</Link>
              </li>
              <li className="side-item">
                <Link to="/documentation/installation">Installation</Link>
              </li>
              <li className="side-item">
                <Link to="/documentation/quickstart">Quick Start</Link>
              </li>
            </ul>
          )}
        </div>

        {/* DATABASE */}
        <div className="side-section">
          <div
            className="side-title clickable"
            onClick={() => toggle("database")}
          >
            DATABASE
          </div>
          {open === "database" && (
            <ul className="side-list">
              <li className="side-item">
                <Link to="/documentation/auction-db">Auction DB</Link>
              </li>
              <li className="side-item">
                <Link to="/documentation/db-reference">DB Reference</Link>
              </li>
              <li className="side-item">
                <Link to="/documentation/er-diagram">ER Diagram</Link>
              </li>
            </ul>
          )}
        </div>

        {/* BACKEND */}
        <div className="side-section">
          <div
            className="side-title clickable"
            onClick={() => toggle("backend")}
          >
            BACKEND
          </div>
          {open === "backend" && (
            <ul className="side-list">
              <li className="side-item">
                <Link to="/documentation/spring">Spring Container</Link>
              </li>
              <li className="side-item">
                <Link to="/documentation/api">API Reference</Link>
              </li>
              <li className="side-item">
                <Link to="/documentation/auth">Authentication</Link>
              </li>
            </ul>
          )}
        </div>

        {/* FRONTEND */}
        <div className="side-section">
          <div
            className="side-title clickable"
            onClick={() => toggle("frontend")}
          >
            FRONTEND
          </div>
          {open === "frontend" && (
            <ul className="side-list">
              <li className="side-item">
                <Link to="/documentation/bidding-ui">Bidding UI</Link>
              </li>
              <li className="side-item">
                <Link to="/documentation/feedback">Feedback System</Link>
              </li>
              <li className="side-item">
                <Link to="/documentation/ui-components">UI Components</Link>
              </li>
            </ul>
          )}
        </div>

        {/* ARCHITECTURE */}
        <div className="side-section">
          <div
            className="side-title clickable"
            onClick={() => toggle("architecture")}
          >
            ARCHITECTURE
          </div>
          {open === "architecture" && (
            <ul className="side-list">
              <li className="side-item">
                <Link to="/documentation/architecture">
                  System Architecture
                </Link>
              </li>
            </ul>
          )}
        </div>

        {/* ABOUT */}
        <div className="side-section">
          <div
            className="side-title clickable"
            onClick={() => toggle("about")}
          >
            ABOUT
          </div>
          {open === "about" && (
            <ul className="side-list">
              <li className="side-item">
                <Link to="/documentation/about">About Project</Link>
              </li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
