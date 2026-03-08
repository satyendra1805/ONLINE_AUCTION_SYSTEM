import React, { useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  // ✅ SINGLE SOURCE OF TRUTH
  const loggedUser = useMemo(
    () => JSON.parse(localStorage.getItem("loggedUser")),
    []
  );
  const role = loggedUser?.role;

  const goHome = () => {
    const normalized = role?.toLowerCase();
    if (normalized === "admin") navigate("/admin-home");
    else if (normalized === "seller") navigate("/post-auction");
    else if (normalized === "buyer") navigate("/live-auctions");
    else navigate("/");
  };

  const logout = () => {
    localStorage.clear();
    setExpanded(false);
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark app-navbar fixed-top">
      <div className="container-fluid px-3">
        <button className="navbar-brand app-navbar__brand" onClick={goHome}>
          ONLINE AUCTION SYSTEM
        </button>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="appNavbar"
          aria-expanded={expanded}
          aria-label="Toggle navigation"
          onClick={() => setExpanded((v) => !v)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse ${expanded ? "show" : ""}`} id="appNavbar">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 gap-lg-2">
            {/* ================= GUEST ================= */}
            {!role && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/" onClick={() => setExpanded(false)}>
                    HOME
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className="nav-link"
                    to="/user-login"
                    onClick={() => setExpanded(false)}
                  >
                    USER LOGIN
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className="nav-link"
                    to="/register"
                    onClick={() => setExpanded(false)}
                  >
                    REGISTER
                  </NavLink>
                </li>
              </>
            )}

            {/* ================= BUYER ================= */}
            {role === "buyer" && (
              <>
                <li className="nav-item">
                  <NavLink
                    className="nav-link"
                    to="/live-auctions"
                    onClick={() => setExpanded(false)}
                  >
                    LIVE AUCTIONS
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/my-bids" onClick={() => setExpanded(false)}>
                    MY BIDS
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/orders" onClick={() => setExpanded(false)}>
                    ORDERS
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/profile" onClick={() => setExpanded(false)}>
                    PROFILE
                  </NavLink>
                </li>
                <li className="nav-item">
                  <button className="btn btn-sm btn-danger ms-lg-2" onClick={logout}>
                    LOGOUT
                  </button>
                </li>
              </>
            )}

            {/* ================= SELLER ================= */}
            {role === "seller" && (
              <>
                <li className="nav-item">
                  <NavLink
                    className="nav-link"
                    to="/live-auctions"
                    onClick={() => setExpanded(false)}
                  >
                    LIVE BIDS
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className="nav-link"
                    to="/post-auction"
                    onClick={() => setExpanded(false)}
                  >
                    POST AUCTION
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/profile" onClick={() => setExpanded(false)}>
                    PROFILE
                  </NavLink>
                </li>
                <li className="nav-item">
                  <button className="btn btn-sm btn-danger ms-lg-2" onClick={logout}>
                    LOGOUT
                  </button>
                </li>
              </>
            )}

            {/* ================= ADMIN ================= */}
            {role === "admin" && (
              <>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/admin-home" onClick={() => setExpanded(false)}>
                    ADMIN HOME
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className="nav-link"
                    to="/register-seller"
                    onClick={() => setExpanded(false)}
                  >
                    REGISTER SELLER
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/post-auction" onClick={() => setExpanded(false)}>
                    POST AUCTION
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    className="nav-link"
                    to="/bidding-details"
                    onClick={() => setExpanded(false)}
                  >
                    BIDDING DETAILS
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/graph" onClick={() => setExpanded(false)}>
                    GRAPH
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/profile" onClick={() => setExpanded(false)}>
                    PROFILE
                  </NavLink>
                </li>
                <li className="nav-item">
                  <button className="btn btn-sm btn-danger ms-lg-2" onClick={logout}>
                    LOGOUT
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
