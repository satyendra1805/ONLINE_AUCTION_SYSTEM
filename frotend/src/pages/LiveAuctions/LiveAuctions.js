import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./LiveAuctions.css";
import auctionService from "../../services/auctionService";
import biddingService from "../../services/biddingService";
import userService from "../../services/userService";

function LiveAuctions() {
  const navigate = useNavigate();
  const [auctions, setAuctions] = useState([]);
  const [bidAmounts, setBidAmounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showMineOnly, setShowMineOnly] = useState(false);

  const bidderNameCacheRef = useRef(new Map());

  const loggedUser = useMemo(
    () => JSON.parse(localStorage.getItem("loggedUser")),
    []
  );
  const normalizedRole = loggedUser?.role?.toLowerCase();
  const isSellerAccount = normalizedRole === "seller";

  const resolveBidderName = useCallback(async (bidderId) => {
    if (!bidderId) return "N/A";

    // Fast path: cached
    if (bidderNameCacheRef.current.has(bidderId)) {
      return bidderNameCacheRef.current.get(bidderId);
    }

    // If backend stores bidderId as email, prefer a friendly display
    if (typeof bidderId === "string" && bidderId.includes("@")) {
      const display = bidderId.split("@")[0] || bidderId;
      bidderNameCacheRef.current.set(bidderId, display);
      return display;
    }

    // Otherwise try to resolve from user service (Mongo/ObjectId, numeric id, etc.)
    try {
      const user = await userService.getUserById(bidderId);
      const display = user?.name || user?.email || String(bidderId);
      bidderNameCacheRef.current.set(bidderId, display);
      return display;
    } catch (e) {
      const fallback = String(bidderId);
      bidderNameCacheRef.current.set(bidderId, fallback);
      return fallback;
    }
  }, []);

  const fetchAuctions = useCallback(async () => {
    try {
      let allAuctions;
      try {
        allAuctions = await auctionService.getAllAuctions();
      } catch (primaryErr) {
        // Fallback for roles/backends that block authenticated access.
        const status =
          primaryErr?.status ||
          primaryErr?.statusCode ||
          primaryErr?.response?.status;
        const msg = typeof primaryErr === "string" ? primaryErr : primaryErr?.message;
        const looksForbidden =
          msg?.includes("403") ||
          msg?.includes("401") ||
          status === 401 ||
          status === 403;
        if (!looksForbidden) throw primaryErr;
        allAuctions = await auctionService.getAllAuctionsPublic();
      }
      const now = new Date();

      // Filter and update status
      const activeAuctions = allAuctions
        .map(a => {
          const endTime = a.endTime || a.endDate;
          if (a.status === "ACTIVE" && endTime && new Date(endTime) <= now) {
            return { ...a, status: "CLOSED" };
          }
          return a;
        })
        .filter(a => a.status === "ACTIVE" || a.status === "Ongoing");

      // Fetch highest bids and top 5 bids for each auction
      const auctionsWithBids = await Promise.all(
        activeAuctions.map(async (auction) => {
          try {
            const highestBid = await biddingService.getHighestBid(auction.id);
            // Get top 5 highest bids using the new endpoint
            const top5Bids = await biddingService.getTopBids(auction.id, 5);
            const allBids = await biddingService.getBidsForAuction(auction.id);

            const top5BidsWithNames = await Promise.all(
              (top5Bids || []).map(async (bid) => ({
                ...bid,
                bidderName: await resolveBidderName(bid.bidderId),
              }))
            );
            
            // Fetch seller details
            let sellerName = auction.sellerId || auction.seller || "N/A";
            try {
              const seller = await userService.getUserById(auction.sellerId || auction.seller);
              sellerName = seller?.name || seller?.email || sellerName;
            } catch (err) {
              console.log("Could not fetch seller details:", err);
            }
            
            return {
              ...auction,
              highestBid: highestBid?.bidAmount || auction.startingPrice,
              highestBidderId: highestBid?.bidderId,
              totalBids: allBids?.length || 0,
              top5Bids: top5BidsWithNames,
              // Map backend fields to frontend fields
              name: auction.title || auction.name,
              startPrice: auction.startingPrice,
              endDate: auction.endTime || auction.endDate,
              seller: sellerName,
              sellerId: auction.sellerId || auction.seller,
              image: auction.images?.[0] || auction.image,
            };
          } catch (err) {
            // If no bids exist, use starting price
            let sellerName = auction.sellerId || auction.seller || "N/A";
            try {
              const seller = await userService.getUserById(auction.sellerId || auction.seller);
              sellerName = seller?.name || seller?.email || sellerName;
            } catch (e) {
              // Keep default sellerName
            }
            
            return {
              ...auction,
              highestBid: auction.startingPrice,
              highestBidder: "No Bids Yet",
              totalBids: 0,
              top5Bids: [],
              name: auction.title || auction.name,
              startPrice: auction.startingPrice,
              endDate: auction.endTime || auction.endDate,
              seller: sellerName,
              sellerId: auction.sellerId || auction.seller,
              image: auction.images?.[0] || auction.image,
            };
          }
        })
      );

      setAuctions(auctionsWithBids);
      setLoading(false);
    } catch (err) {
      setError(err?.error || err?.message || "Failed to load auctions");
      setLoading(false);
    }
  }, [resolveBidderName]);

  // 🔁 FETCH AUCTIONS FROM API
  useEffect(() => {
    fetchAuctions();
    const interval = setInterval(fetchAuctions, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [fetchAuctions]);

  const handleBidChange = (id, value) => {
    setBidAmounts({ ...bidAmounts, [id]: value });
  };

  const placeBid = async (auction) => {
    if (!loggedUser) {
      alert("Please login first to place a bid");
      navigate("/user-login");
      return;
    }
    // ❌ SELLER CANNOT BID ON OWN AUCTION
    const sellerId = auction.sellerId || auction.seller;
    if (sellerId === loggedUser.id || sellerId === loggedUser.email) {
      alert("You cannot bid on your own auction");
      return;
    }

    // ❌ ONLY BUYERS CAN BID
    if (loggedUser.role !== "buyer" && loggedUser.role !== "BUYER") {
      alert("Only buyers can place bids");
      return;
    }

    const bidValue = Number(bidAmounts[auction.id]);

    if (!bidValue || bidValue <= auction.highestBid) {
      alert("Bid must be higher than current highest bid");
      return;
    }

    try {
      const bidData = {
        auctionId: auction.id,
        bidderId: loggedUser.id || loggedUser.email,
        bidAmount: bidValue,
      };

      await biddingService.placeBid(bidData);
      setBidAmounts({ ...bidAmounts, [auction.id]: "" });
      alert("Bidding Placed Successfully");
      // Refresh auctions to show updated bid
      fetchAuctions();
    } catch (err) {
      const errorMessage = err?.error || err?.message || "Failed to place bid";
      alert(errorMessage);
    }
  };

  const visibleAuctions = useMemo(() => {
    if (!isSellerAccount || !showMineOnly) return auctions;
    const sellerIdentifier = loggedUser?.id || loggedUser?.email;
    if (!sellerIdentifier) return auctions;

    return (auctions || []).filter((a) => {
      const sid = a.sellerId || a.seller;
      return sid === sellerIdentifier || String(sid) === String(sellerIdentifier);
    });
  }, [auctions, isSellerAccount, showMineOnly, loggedUser]);

  if (loading) {
    return (
      <div className="page-content">
        <div className="table-container">
          <h2 className="page-heading">LIVE AUCTIONS</h2>
          <p>Loading auctions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-content">
        <div className="table-container">
          <h2 className="page-heading">LIVE AUCTIONS</h2>
          <p className="error-message">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="table-container">
        <h2 className="page-heading">LIVE AUCTIONS</h2>

        {isSellerAccount && (
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <button
              className={`btn btn-sm ${showMineOnly ? "btn-warning" : "btn-outline-warning"}`}
              onClick={() => setShowMineOnly((v) => !v)}
            >
              {showMineOnly ? "SHOW ALL LIVE BIDS" : "MY LIVE BIDS"}
            </button>
            <div className="text-white-50 small">
              Sellers can view all bids. Bidding is disabled for seller accounts.
            </div>
          </div>
        )}

        {visibleAuctions.length === 0 ? (
          <p className="no-data">No live auctions available</p>
        ) : (
          <div className="table-responsive">
            <table className="auction-table table table-striped table-hover align-middle">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Image</th>
                <th>Starting Price</th>
                <th>Current Highest Bid</th>
                <th>Top 5 Bids</th>
                <th>Buyer Price & Name</th>
                <th>End Date</th>
                <th>Seller</th>
                <th>Bid</th>
              </tr>
            </thead>

            <tbody>
              {visibleAuctions.map(a => {
              const sellerId = a.sellerId || a.seller;
              const isOwnAuction =
                loggedUser &&
                (loggedUser.email === sellerId ||
                  loggedUser.id === sellerId ||
                  String(loggedUser.email) === String(sellerId) ||
                  String(loggedUser.id) === String(sellerId));
              const isBuyer = normalizedRole === "buyer";
              const isAdmin = normalizedRole === "admin";

              return (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  <td>{a.category}</td>

                  <td>
                    {a.image ? (
                      <img
                        src={a.image}
                        alt={a.name}
                        className="auction-img img-fluid"
                      />
                    ) : (
                      "No Image"
                    )}
                  </td>

                  <td>{a.startPrice}</td>
                  <td className="price">{a.highestBid}</td>

                  <td>{a.totalBids}</td>
                  <td>
                    {a.top5Bids && a.top5Bids.length > 0 ? (
                      <div className="top-bids-list">
                        {a.top5Bids.map((bid, idx) => (
                          <div key={idx} className="bid-item">
                            <span className="bid-rank">#{idx + 1}</span>
                            <span className="bid-amount">₹{bid.bidAmount}</span>
                            <span className="bidder-name" title={bid.bidderId}>
                              {bid.bidderName || bid.bidderId}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      "No bids yet"
                    )}
                  </td>
                  <td>{a.endDate ? new Date(a.endDate).toLocaleString() : 'N/A'}</td>
                  <td>{a.seller || 'N/A'}</td>

                  <td>
                    {!loggedUser ? (
                      <button
                        className="bid-btn"
                        onClick={() => {
                          alert("Please login first to place a bid");
                          navigate("/user-login");
                        }}
                      >
                        LOGIN TO BID
                      </button>
                    ) : isSellerAccount ? (
                      <span className="disabled-text">
                        Seller view (bidding disabled)
                        {isOwnAuction ? " • Own auction" : ""}
                      </span>
                    ) : !isBuyer && !isAdmin ? (
                      <span className="disabled-text">
                        Buyers only
                      </span>
                    ) : (
                      <>
                        <input
                          type="number"
                          placeholder="Enter bid"
                          min={a.highestBid + 1}
                          value={bidAmounts[a.id] || ""}
                          onChange={(e) =>
                            handleBidChange(a.id, e.target.value)
                          }
                        />
                        <button
                          className="bid-btn"
                          onClick={() => placeBid(a)}
                        >
                          PLACE BID
                        </button>
                      </>
                    )}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </div>
  );
}

export default LiveAuctions;
