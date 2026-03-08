// src/components/RouterRoot.js
import React from "react";
import { Routes, Route } from "react-router-dom";

import DocsLayout from "./DocsLayout";

// Pages
import Introduction from "../pages/Introduction";
import Architecture from "../pages/Architecture";
import About from "../pages/About";

import BiddingUI from "../pages/BiddingUI";
import FeedbackSystem from "../pages/FeedbackSystem";
import UIComponents from "../pages/UIComponents";

import Installation from "../pages/Installation";
import QuickStart from "../pages/QuickStart";

export default function RouterRoot() {
  return (
    <Routes>
      <Route path="/" element={<DocsLayout />}>
        {/* GETTING STARTED */}
        <Route index element={<Introduction />} />
        <Route path="installation" element={<Installation />} />
        <Route path="quickstart" element={<QuickStart />} />

        {/* FRONTEND */}
        <Route path="bidding-ui" element={<BiddingUI />} />
        <Route path="feedback" element={<FeedbackSystem />} />
        <Route path="ui-components" element={<UIComponents />} />

        {/* OTHER */}
        <Route path="architecture" element={<Architecture />} />
        <Route path="about" element={<About />} />
      </Route>
    </Routes>
  );
}
