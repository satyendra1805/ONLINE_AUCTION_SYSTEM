// src/pages/BiddingUI.js
import React from "react";

export default function BiddingUI() {
  return (
    <div>
      <h3 id="bidding" className="section-h">Bidding UI</h3>

      <p>
        The Bidding UI allows registered users to participate in live auctions
        by placing bids in real time. It provides a responsive and interactive
        interface to ensure transparency and fairness during the auction
        process.
      </p>

      <h4>Key Features</h4>
      <ul className="features">
        <li>Real-time display of current highest bid</li>
        <li>Bid input with validation rules</li>
        <li>Live auction countdown timer</li>
        <li>Bid history visibility</li>
        <li>Error handling for invalid bids</li>
      </ul>

      <h4>Bid Validation</h4>
      <p>
        The system validates each bid to ensure that the bid amount is greater
        than the current highest bid and that the auction is still active.
        Unauthorized users are restricted from bidding.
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
