// src/pages/FeedbackSystem.js
import React from "react";

export default function FeedbackSystem() {
  return (
    <div>
      <h3 id="feedback" className="section-h">Feedback System</h3>

      <p>
        The Feedback System allows users to share their experience after
        participating in auctions. It helps improve platform quality by
        collecting structured and meaningful user feedback.
      </p>

      <h4>Key Features</h4>
      <ul className="features">
        <li>Post-auction feedback submission</li>
        <li>Rating system (stars or score-based)</li>
        <li>Text-based comments with validation</li>
        <li>Feedback visibility for admins</li>
        <li>Spam and duplicate feedback prevention</li>
      </ul>

      <h4>Feedback Validation</h4>
      <p>
        Only authenticated users who have participated in an auction can submit
        feedback. Input validation ensures appropriate language and length.
      </p>

      <h4>Technology Used</h4>
      <ul className="features">
        <li>Frontend: React.js</li>
        <li>Backend: REST APIs</li>
        <li>Database: MongoDB</li>
      </ul>
    </div>
  );
}
