// src/pages/Home.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

// ✅ IMPORT IMAGES FROM SRC
import databaseImg from "../assets/database.jpg";
import backendImg from "../assets/backend.jpg";
import frontendImg from "../assets/frontend.jpg";

export default function Home() {
  const nav = useNavigate();

  const cards = [
    {
      id: "database",
      title: "Database",
      text: "Learn about the database structure, schemas, and ER diagrams.",
      img: databaseImg
    },
    {
      id: "backend",
      title: "Backend",
      text: "Explore the Spring Boot backend architecture and APIs.",
      img: backendImg
    },
    {
      id: "frontend",
      title: "Frontend",
      text: "Discover the React frontend components and user experience.",
      img: frontendImg
    }
  ];

  const [activeId, setActiveId] = useState(null);

  const toggle = (id) => {
    setActiveId((prev) => (prev === id ? null : id));
    setTimeout(() => {
      const el = document.getElementById(`card-${id}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  };

  return (
    <div style={{ padding: "24px 18px" }}>
      <div className="container">
        <h1 className="page-h1">Online Auction Platform</h1>
        <p className="muted">
          Complete documentation & overview for your Auction platform — start here.
        </p>

        <div style={{ height: 1, background: "var(--border)", margin: "22px 0" }} />

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {cards.map((c) => {
            const isOpen = activeId === c.id;

            return (
              <article
                key={c.id}
                id={`card-${c.id}`}
                className="info-box"
                style={{ padding: 0, overflow: "hidden" }}
              >
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "14px 18px",
                    gap: 12
                  }}
                >
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <img
                      src={c.img}
                      alt={c.title}
                      className="card-thumb"
                      style={{
                        width: 56,
                        height: 40,
                        borderRadius: 6,
                        objectFit: "cover",
                        border: "1px solid var(--border)"
                      }}
                    />
                    <div>
                      <h3 style={{ margin: 0, fontSize: 18 }}>{c.title}</h3>
                      <div style={{ color: "var(--muted)", fontSize: 13 }}>
                        {c.text}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      className="btn outline"
                      onClick={() => nav("/documentation")}
                    >
                      Read More
                    </button>

                    <button
                      onClick={() => toggle(c.id)}
                      style={{
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        fontSize: 16,
                        color: "var(--muted)"
                      }}
                    >
                      {isOpen ? "▲" : "▼"}
                    </button>
                  </div>
                </div>

                {/* Expandable panel */}
                <div
                  style={{
                    maxHeight: isOpen ? 1000 : 0,
                    overflow: "hidden",
                    transition: "max-height 300ms ease",
                    borderTop: "1px solid var(--border)"
                  }}
                >
                  <div style={{ padding: isOpen ? "16px 18px" : "0 18px" }}>
                    <div className="card-image-wrap">
                      <img
                        src={c.img}
                        alt={c.title}
                        className="card-image"
                      />
                    </div>

                    {isOpen && (
                      <div style={{ marginTop: 12 }}>
                        <ul style={{ color: "var(--muted)" }}>
                          <li><strong>What you'll find:</strong> Overview, diagrams, examples</li>
                          <li><strong>Who it's for:</strong> Developers, DBAs, maintainers</li>
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
