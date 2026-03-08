import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";
import auctionService from "../../services/auctionService";
import biddingService from "../../services/biddingService";
import userService from "../../services/userService";

function Home() {
  const navigate = useNavigate();
  const [liveAuctions, setLiveAuctions] = useState([]);
  const [now, setNow] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  
  const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));
  const role = loggedUser?.role?.toLowerCase();

  // If user is already logged in, don't show the public landing hero.
  useEffect(() => {
    if (!role) return;

    if (role === "admin") navigate("/admin-home", { replace: true });
    else if (role === "seller") navigate("/post-auction", { replace: true });
    else navigate("/live-auctions", { replace: true });
  }, [role, navigate]);

  // ⏱️ CLOCK (for live countdown)
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 🔄 LOAD LIVE AUCTIONS FROM API (visible for guests too)
  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        setLoadError("");
        let allAuctions;
        try {
          allAuctions = await auctionService.getAllAuctions();
        } catch (primaryErr) {
          // If backend blocks authenticated/role-based access or token is invalid,
          // retry without auth headers so guests can still browse.
          const status = primaryErr?.status || primaryErr?.statusCode || primaryErr?.response?.status;
          const msg = typeof primaryErr === 'string' ? primaryErr : primaryErr?.message;
          const looksForbidden = msg?.includes('403') || msg?.includes('401') || status === 401 || status === 403;
          if (!looksForbidden) throw primaryErr;
          allAuctions = await auctionService.getAllAuctionsPublic();
        }
        const now = new Date();

        // Filter active auctions
        const activeAuctions = allAuctions
          .map(a => {
            const endTime = a.endTime || a.endDate;
            if (a.status === "ACTIVE" && endTime && new Date(endTime) <= now) {
              return { ...a, status: "CLOSED" };
            }
            return a;
          })
          .filter(a => a.status === "ACTIVE" || a.status === "Ongoing");

        // Fetch highest bids for each auction
        const auctionsWithBids = await Promise.all(
          activeAuctions.map(async (auction) => {
            try {
              const highestBid = await biddingService.getHighestBid(auction.id);
              
              // Fetch seller details
              let sellerName = auction.sellerId || auction.seller || "N/A";
              if (loggedUser) {
                try {
                  const seller = await userService.getUserById(auction.sellerId || auction.seller);
                  sellerName = seller?.name || seller?.email || sellerName;
                } catch (err) {
                  console.log("Could not fetch seller details:", err);
                }
              }
              
              return {
                ...auction,
                highestBid: highestBid?.bidAmount || auction.startingPrice,
                highestBidder: highestBid?.bidderId || (loggedUser ? "No Bids Yet" : "Login to see bidder"),
                name: auction.title || auction.name,
                startPrice: auction.startingPrice,
                endDate: auction.endTime || auction.endDate,
                seller: sellerName,
                image: auction.images?.[0] || auction.image,
              };
            } catch (err) {
              // Fetch seller details even on error
              let sellerName = auction.sellerId || auction.seller || "N/A";
              if (loggedUser) {
                try {
                  const seller = await userService.getUserById(auction.sellerId || auction.seller);
                  sellerName = seller?.name || seller?.email || sellerName;
                } catch (e) {
                  // Keep default sellerName
                }
              }
              
              return {
                ...auction,
                highestBid: auction.startingPrice,
                highestBidder: loggedUser ? "No Bids Yet" : "Login to see bids",
                name: auction.title || auction.name,
                startPrice: auction.startingPrice,
                endDate: auction.endTime || auction.endDate,
                seller: sellerName,
                image: auction.images?.[0] || auction.image,
              };
            }
          })
        );

        setLiveAuctions(auctionsWithBids);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching auctions:", err);
        const msg =
          typeof err === "string"
            ? err
            : err?.message === "Network Error"
              ? "Network Error: backend not reachable / CORS blocked. Ensure backend is running and REACT_APP_API_BASE_URL (or CRA proxy) points to it."
              : err?.error || err?.message || "Failed to load live auctions";
        setLoadError(msg);
        setLoading(false);
      }
    };

    fetchAuctions();
    const interval = setInterval(fetchAuctions, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [loggedUser]);

  // ⏱️ COUNTDOWN FORMAT
  const getTimeLeft = (endDate) => {
    const diff = new Date(endDate) - now;
    if (diff <= 0) return "Ended";

    const mins = Math.floor(diff / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    return `${mins}m ${secs}s`;
  };

  return (
    <>
      {/* ================= HERO ================= */}
      <div className="hero">
        <div className="hero-overlay">
          <h1 className="hero-title">ONLINE AUCTION SYSTEM</h1>
          <p className="hero-subtitle">
            Bid Smart • Buy Fast • Sell Easy
          </p>

          <div className="hero-buttons">
            {!loggedUser ? (
              <>
                <button className="btn primary" onClick={() => navigate("/user-login")}>
                  USER LOGIN
                </button>

                <button className="btn secondary" onClick={() => navigate("/register")}>
                  REGISTER
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn primary"
                  onClick={() => navigate("/live-auctions")}
                >
                  GO TO LIVE AUCTIONS
                </button>

                <button
                  className="btn secondary"
                  onClick={() => {
                    const role = loggedUser?.role;
                    if (role === "admin") navigate("/admin-home");
                    else if (role === "seller") navigate("/post-auction");
                    else navigate("/user-home");
                  }}
                >
                  DASHBOARD
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ================= LIVE BIDS ================= */}
      <div className="live-section">
        <h2 className="live-title">🔥 Current Running Bids</h2>

        {!loggedUser && (
          <p className="no-live" style={{ marginBottom: 10 }}>
            You can browse live auctions as a guest. Login to place bids.
          </p>
        )}

        {loading ? (
          <p className="no-live">Loading auctions...</p>
        ) : loadError ? (
          <p className="no-live">{loadError}</p>
        ) : liveAuctions.length === 0 ? (
          <p className="no-live">No live auctions available</p>
        ) : (
          <div className="live-scroll">
            {liveAuctions.map((item) => {
              const timeLeft = getTimeLeft(item.endDate);
              const isEndingSoon = new Date(item.endDate) - now < 60000; // 1 min

              return (
                <div
                  key={item.id}
                  className={`live-card ${isEndingSoon ? "ending-soon" : ""}`}
                  onClick={() => navigate("/live-auctions")}
                >
                  {item.image && (
                    <img src={item.image} alt={item.name} className="live-img" />
                  )}

                  <h3>{item.name}</h3>

                  <p className="price">₹ {item.highestBid}</p>

                  <p className="bidder">
                    Bidder:
                    <br />
                    <span>{item.highestBidder}</span>
                  </p>

                  <p className="countdown">⏳ {timeLeft}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default Home;
