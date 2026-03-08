// src/pages/UIComponents.js
import React from "react";

export default function UIComponents() {
  return (
    <div>
      <h3 id="components" className="section-h">UI Components</h3>

      <p>
        The UI Components module defines the reusable and modular user interface
        elements used throughout the Online Auction Platform. These components
        ensure consistency, reusability, and maintainability across the
        application.
      </p>

      <h4>Core UI Components</h4>
      <ul className="features">
        <li><strong>Header</strong> – Displays application branding and navigation</li>
        <li><strong>Sidebar</strong> – Provides documentation and feature navigation</li>
        <li><strong>Auction Cards</strong> – Displays auction listings</li>
        <li><strong>Bid Input</strong> – Allows users to place bids</li>
        <li><strong>Buttons & Forms</strong> – Used for user interaction</li>
      </ul>

      <h4>Design Principles</h4>
      <ul className="features">
        <li>Reusable and modular components</li>
        <li>Responsive design for all screen sizes</li>
        <li>Consistent styling using CSS</li>
        <li>Separation of logic and presentation</li>
      </ul>

      <h4>Technology Used</h4>
      <ul className="features">
        <li>React.js functional components</li>
        <li>CSS for styling</li>
        <li>Props and hooks for data handling</li>
      </ul>

      <p>
        By using reusable UI components, the system achieves a clean codebase,
        faster development, and a consistent user experience.
      </p>
    </div>
  );
}
