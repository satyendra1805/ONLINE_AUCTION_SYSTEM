// src/pages/AuctionDB.js
import React from "react";
import erDiagram from "../assets/er-diagram.jpg";

export default function AuctionDB() {
  return (
    <div>
      {/* Auction DB */}
      <h3 id="auction-db" className="section-h">
        Auction Database
      </h3>

      <p>
        The Online Auction Platform uses <strong>MongoDB</strong>, a NoSQL
        document-based database. Data is stored in collections and documents
        using JSON/BSON format. MongoDB provides high scalability, fast
        read/write operations, and flexible schema design, which is ideal for
        real-time auction and bidding systems.
      </p>

      {/* DB Reference */}
      <h3 id="db-reference" className="section-h">
        DB Reference
      </h3>
      <ul className="features">
        <li><strong>users</strong> – Stores buyer and seller details</li>
        <li><strong>auctions</strong> – Stores auction listings</li>
        <li><strong>bids</strong> – Stores bid history</li>
        <li><strong>payments</strong> – Stores transaction records</li>
      </ul>

      {/* ER Diagram */}
      <h3 id="er-diagram" className="section-h">
        ER Diagram
      </h3>

      <p>
        The ER Diagram illustrates the relationships between Users, Auctions,
        Bids, and Payments in the Online Auction Platform.
      </p>

      <img
        src={erDiagram}
        alt="Online Auction Platform ER Diagram"
        style={{
          width: "100%",
          maxWidth: "900px",
          border: "1px solid #ddd",
          borderRadius: "8px"
        }}
      />

      <p style={{ marginTop: "10px" }}>
        <a href={erDiagram} download>
          ⬇ Download ER Diagram
        </a>
      </p>
      
    </div>
  );
}
