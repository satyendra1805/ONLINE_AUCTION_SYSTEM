// src/pages/Introduction.js
import React from "react";
import Installation from "./Installation";
import QuickStart from "./QuickStart";
import AuctionDB from "./AuctionDB";
import BiddingUI from "./BiddingUI";
import UIComponents from "./UIComponents";
import FeedbackSystem from "./FeedbackSystem";


export default function Introduction() {
  return (
    <div>
      <h1 className="page-h1">Introduction</h1>
      <h2 className="page-h2">Introduction</h2>
      <p className="muted">
        Welcome to the Online Auction Platform documentation.
      </p>

      <h3 id="what" className="section-h">
        What is Online Auction Platform?
      </h3>
      <p>
        Online Auction Platform is a secure platform for hosting online auctions.
      </p>

      {/* ✅ INSTALLATION SECTION */}
   <Installation />

      {/* ✅ QUICK START SECTION */}
  <QuickStart />
      {/* ✅ AUCTION DATABASE SECTION */}
      
<AuctionDB />
<BiddingUI />
<UIComponents />

    </div>
  );
}
