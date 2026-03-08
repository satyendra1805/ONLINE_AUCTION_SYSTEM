// src/pages/About.js
import React from "react";

const TEAM = [
  { no: "01", name: "Rajat Mourya", prn: "250850120032", github: "rajatmourya" },
  { no: "02", name: "Satyendra Singh Rathore", prn: "250850120154", github: "satyendra1805" },
  { no: "03", name: "Rajdeep Kala", prn: "250850120133", github: "Rajdeepk9425" },
  { no: "04", name: "Soham Kumar Dey", prn: "250850120162", github: "SohamDey80" },
  { no: "05", name: "Vikhyat Gupta", prn: "250850120189", github: "VikhyatGupt" }
];

export default function About() {
  return (
    <div>
      <h1 className="page-h1">About</h1>

      <div style={{ display: "flex", gap: 22 }}>
        {/* Left column: content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <section className="info-box">
            <h2 className="section-h">About Online Auction Platform</h2>
            <p className="muted" style={{ marginTop: 8 }}>
              The Online Auction Platform is a secure and reliable platform designed for hosting online auctions and
              managing bidding workflows. Built with modern web technologies, it focuses on performance, transparency and
              a great user experience for both buyers and sellers.
            </p>

            <div className="rule" />

            <h3 style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span role="img" aria-label="doc">📄</span> Project Details
            </h3>

            <div style={{ paddingTop: 8 }}>
              <div style={{ marginBottom: 8 }}>
                <strong>Course Name:</strong> PG-DAC
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>Batch Name:</strong> August 2025
              </div>
              <div style={{ marginBottom: 8 }}>
                <strong>Group Number:</strong> 19
              </div>

              <div className="rule" />
              <div style={{ marginTop: 10 }}>
                <strong>Project Title</strong>
                <div style={{ color: "var(--muted)", marginTop: 6 }}>
                  <strong>Online Auction Platform</strong>
                </div>
              </div>
            </div>
          </section>

          {/* Team members */}
          <section className="info-box" style={{ marginTop: 18 }}>
            <h3 style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span role="img" aria-label="team">👥</span> Team Members
            </h3>

            <div style={{ overflowX: "auto", marginTop: 10 }}>
              <table className="team-table">
                <thead>
                  <tr>
                    <th>Sr. No</th>
                    <th>Name</th>
                    <th>PRN</th>
                    <th>GitHub</th>
                  </tr>
                </thead>
                <tbody>
                  {TEAM.map((p) => (
                    <tr key={p.prn}>
                      <td>{p.no}</td>
                      <td>{p.name}</td>
                      <td>{p.prn}</td>
                      <td>
                        <a
                          href={`https://github.com/${p.github.replace("@", "")}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {p.github.startsWith("@") ? p.github : `@${p.github}`}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Project description */}
          <section className="info-box" style={{ marginTop: 18 }}>
            <h3 style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span role="img" aria-label="desc">📘</span> Project Description
            </h3>

            {/* Project title only (no long description) */}
            <p><strong>Online Auction Platform</strong></p>

            <ol className="features" style={{ marginTop: 8 }}>
              <li><strong>Secure Web-Based Platform</strong> for online auctions and real-time results.</li>
              <li><strong>Admin Management</strong> to manage items, users, and results.</li>
              <li><strong>Modern Architecture</strong> using React for frontend, Spring Boot for backend and SQL storage.</li>
              <li><strong>Transparency & Security</strong> to ensure integrity of bids and audit trails.</li>
            </ol>
          </section>

          {/* Technology */}
          <section className="info-box" style={{ marginTop: 18 }}>
            <h3 style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span role="img" aria-label="tech">🧰</span> Technology Stack
            </h3>

            <div style={{ marginTop: 12 }}>
              <strong>Frontend</strong>
              <ul style={{ marginTop: 8 }}>
                <li>React.js - Modern UI framework</li>
                <li>HTML5 & CSS3 - Responsive design</li>
                <li>JavaScript (ES6+) - Interactive components</li>
              </ul>

              <strong style={{ display: "block", marginTop: 10 }}>Backend</strong>
              <ul style={{ marginTop: 8 }}>
                <li>Spring Boot - REST APIs</li>
                <li>MongoDB- Persistent storage</li>
              </ul>
            </div>
          </section>
        </div>

        {/* NOTE: removed the aside Quick Summary from About.js to avoid duplication.
            The DocsLayout renders the Quick Summary in the right aside for About route. */}
      </div>
    </div>
  );
}
