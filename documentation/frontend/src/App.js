// src/App.js
import React from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import RouterRoot from "./components/RouterRoot"; // docs router

export default function App() {
  return (
    <div className="app-root">
      <Header />
      <main style={{ paddingTop: 0 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/documentation/*" element={<RouterRoot />} />
        </Routes>
      </main>
    </div>
  );
}
