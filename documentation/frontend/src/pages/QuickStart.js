// src/pages/QuickStart.js
import React from "react";

export default function QuickStart() {
  return (
    <div>
      <h3 id="quickstart" className="section-h">Quick Start</h3>

      <p>
        Use this quick start guide to run the Online Auction Platform quickly.
      </p>

      <ol className="features">
        <li>
          <strong>Install Node.js</strong>
          <p>
            Download from{" "}
            <a
              href="https://nodejs.org"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://nodejs.org
            </a>
          </p>
        </li>

        <li>
          <strong>Install dependencies</strong>
          <pre>npm install</pre>
        </li>

        <li>
          <strong>Start the server</strong>
          <pre>npm start</pre>
        </li>

        <li>
          <strong>Open in browser</strong>
          <p>
            <a
              href="http://localhost:3000"
              target="_blank"
              rel="noopener noreferrer"
            >
              http://localhost:3000
            </a>
          </p>
        </li>
      </ol>
    </div>
  );
}
