// src/components/TocCard.js
import React from "react";

export default function TocCard() {
  return (
    <div className="toc-card">
      <div className="toc-inner">
        <div className="toc-title">On this page</div>
        <div className="toc-body">
          <div className="toc-section">Introduction</div>
          <ul className="toc-list">
            <li><a href="#what">What is OAP?</a></li>
            <li><a href="#architecture">Architecture Overview</a></li>
            <li><a href="#features">Auction Features</a></li>
            <h3 id="installation">Installation</h3>

          </ul>
        </div>
      </div>
    </div>
  );
}
