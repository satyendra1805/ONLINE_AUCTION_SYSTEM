import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AuctionStatus.css";

import auctionService from "../../services/auctionService";
import biddingService from "../../services/biddingService";
import userService from "../../services/userService";
import { getJson } from "../../services/storageService";

function AuctionStatus() {
  const navigate = useNavigate();

  const loggedUser = useMemo(() => getJson("loggedUser", null), []);
  const role = loggedUser?.role || localStorage.getItem("role");

  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [nowTick, setNowTick] = useState(() => Date.now());

  const isAdmin = role === "admin" || role === "ADMIN";
  const isSeller = role === "seller" || role === "SELLER";

  const parseEndTime = (auction) => {
    const raw = auction?.endTime || auction?.endDate;
    if (!raw) return null;
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const formatDateTime = (value) => {
    if (!value) return "N/A";
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString();
  };

  const getDisplayStatus = (auction) => {
    const serverStatus = String(auction?.status || "").toUpperCase();
    if (serverStatus === "CLOSED" || serverStatus === "CANCELLED") return "Closed";
    if (serverStatus === "ENDED") return "Ended";

    const end = parseEndTime(auction);
    if (end && end.getTime() <= nowTick) return "Ended";
    return "Ongoing";
  };

  const enrichAuctions = useCallback(async (items) => {
    const highestBidCache = new Map();
    const bidderCache = new Map();

    return Promise.all(
      items.map(async (auction) => {
        const auctionId = auction.id;

        let highestBid = null;
        try {
          if (!highestBidCache.has(auctionId)) {
            highestBid = await biddingService.getHighestBid(auctionId);
            highestBidCache.set(auctionId, highestBid);
          } else {
            highestBid = highestBidCache.get(auctionId);
          }
        } catch {
          highestBid = null;
        }

        const bidderId = highestBid?.bidderId ?? highestBid?.bidder;
        let highestBidder = bidderId || "--";

        if (bidderId && typeof bidderId === "string" && bidderId.includes("@")) {
          highestBidder = bidderId;
        } else if (bidderId != null) {
          try {
            if (!bidderCache.has(bidderId)) {
              const user = await userService.getUserById(bidderId);
              bidderCache.set(bidderId, user);
            }
            const user = bidderCache.get(bidderId);
            highestBidder = user?.name || user?.email || String(bidderId);
          } catch {
            highestBidder = String(bidderId);
          }
        }

        const highestBidAmount =
          highestBid?.bidAmount ??
          highestBid?.amount ??
          null;

        return {
          ...auction,
          _highestBidderDisplay: highestBidder,
          _highestBidAmount: highestBidAmount,
        };
      })
    );
  }, []);

  const fetchAuctions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const all = await auctionService.getAllAuctions();
      const list = Array.isArray(all) ? all : [];

      const filtered = isSeller
        ? list.filter((a) => {
            const sellerId = a?.sellerId;
            return (
              sellerId === loggedUser?.id ||
              String(sellerId) === String(loggedUser?.id) ||
              sellerId === loggedUser?.email
            );
          })
        : list;

      const enriched = await enrichAuctions(filtered);
      setAuctions(enriched);
    } catch (err) {
      const msg = err?.error || err?.message || "Failed to load auctions";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [enrichAuctions, isSeller, loggedUser?.email, loggedUser?.id]);

  useEffect(() => {
    if (!loggedUser) {
      alert("Please login first");
      navigate("/user-login");
      return;
    }

    if (!isAdmin && !isSeller) {
      alert("Auction Status is available for admin/seller only");
      navigate("/");
      return;
    }

    fetchAuctions();
    const refresh = setInterval(fetchAuctions, 30000);
    return () => clearInterval(refresh);
  }, [fetchAuctions, isAdmin, isSeller, loggedUser, navigate]);

  useEffect(() => {
    const tick = setInterval(() => setNowTick(Date.now()), 10000);
    return () => clearInterval(tick);
  }, []);

  const closeAuction = async (auctionId) => {
    const ok = window.confirm("Close this auction now?");
    if (!ok) return;
    try {
      await auctionService.closeAuction(auctionId);
      await fetchAuctions();
      alert("Auction closed successfully");
    } catch (err) {
      const msg = err?.error || err?.message || "Failed to close auction";
      alert(msg);
    }
  };

  const rows = useMemo(() => {
    const copy = [...auctions];
    copy.sort((a, b) => {
      const aEnd = parseEndTime(a)?.getTime() ?? 0;
      const bEnd = parseEndTime(b)?.getTime() ?? 0;
      return bEnd - aEnd;
    });
    return copy;
  }, [auctions]);

  return (
    <div className="page-content">
      <div className="table-container">
        <h2 className="page-heading">AUCTION STATUS</h2>

        {loading && <div style={{ marginBottom: 10 }}>Loading auctions...</div>}
        {error && (
          <div style={{ color: "red", marginBottom: 10 }}>
            {error}
          </div>
        )}

        <table className="auction-table">
          <thead>
            <tr>
              <th>Item Name</th>
              <th>Starting Price</th>
              <th>Highest Bidder</th>
              <th>Highest Bid</th>
              <th>End Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((a) => {
              const displayStatus = getDisplayStatus(a);
              const end = parseEndTime(a);

              return (
                <tr key={a.id}>
                  <td>{a.title || a.name || "--"}</td>
                  <td>{a.startingPrice ?? a.startPrice ?? "--"}</td>
                  <td>{a._highestBidderDisplay ?? "--"}</td>
                  <td className="price">{a._highestBidAmount ?? "--"}</td>
                  <td>{formatDateTime(end || a.endTime || a.endDate)}</td>

                  <td>
                    <span className={`status ${displayStatus.toLowerCase()}`}>
                      {displayStatus}
                    </span>
                  </td>

                  <td>
                    {displayStatus === "Ongoing" ? (
                      <button className="close-btn" onClick={() => closeAuction(a.id)}>
                        CLOSE AUCTION
                      </button>
                    ) : (
                      "--"
                    )}
                  </td>
                </tr>
              );
            })}

            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: 16 }}>
                  No auctions found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AuctionStatus;
