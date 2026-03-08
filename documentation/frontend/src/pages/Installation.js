// src/pages/Installation.js
import React from "react";

export default function Installation() {
  return (
    <div>
      <h3 id="installation" className="section-h">Installation</h3>

      <p>
        Follow these steps to set up the Online Auction Platform on your local machine.
      </p>

      <ol className="features">
        <li>
          <strong>Clone the repository</strong>
          <pre>
            git clone https://github.com/satyendra1805/ONLINE_AUCTION_SYSTEM
          </pre>

          <p>
  Open in browser:{" "}
  <a
    href="https://github.com/satyendra1805/ONLINE_AUCTION_SYSTEM"
    target="_blank"
    rel="noopener noreferrer"
  >
    https://github.com/satyendra1805/ONLINE_AUCTION_SYSTEM
  </a>
</p>
        </li>

        <li>
          <strong>Navigate to the frontend folder</strong>
          <pre>
            cd documentation/frontend
          </pre>
        </li>

        <li>
          <strong>Install dependencies</strong>
          <pre>
            npm install
          </pre>
        </li>

        <li>
          <strong>Start the development server</strong>
          <pre>
            npm start
          </pre>
        </li>

        <li>
          <strong>Open the application</strong>
          <pre>
            http://localhost:3000
          </pre>
        </li>
      </ol>
    </div>
  );
}
