import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./BiddingDetails.css";

import auctionService from "../../services/auctionService";
import biddingService from "../../services/biddingService";
import userService from "../../services/userService";
import transactionService from "../../services/transactionService";
import invoiceService from "../../services/invoiceService";
import { getJson } from "../../services/storageService";
import { downloadInvoicePdf } from "../../utils/invoicePdf";

function BiddingDetails() {
  const navigate = useNavigate();
  const loggedUser = useMemo(() => getJson("loggedUser", null), []);
  const role = loggedUser?.role || localStorage.getItem("role");
  const isAdmin = role === "admin" || role === "ADMIN";
  const isSeller = role === "seller" || role === "SELLER";

  const getUserIdentifier = useCallback(() => {
    if (!loggedUser) return null;
    return loggedUser.id ?? loggedUser.userId ?? loggedUser.email ?? null;
  }, [loggedUser]);

  const [auctions, setAuctions] = useState([]);
  const [bidsByAuctionId, setBidsByAuctionId] = useState({});
  const [txnByAuctionId, setTxnByAuctionId] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const formatDateTime = (value) => {
    if (!value) return "N/A";
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString();
  };

  const runBatched = async (items, batchSize, worker) => {
    const results = [];
    for (let i = 0; i < items.length; i += batchSize) {
      // eslint-disable-next-line no-await-in-loop
      const chunk = await Promise.all(items.slice(i, i + batchSize).map(worker));
      results.push(...chunk);
    }
    return results;
  };

  const fetchBiddingDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const all = await auctionService.getAllAuctions();
      const list = Array.isArray(all) ? all : [];

      const visibleAuctions = isSeller
        ? list.filter((a) => {
            const sellerId = a?.sellerId;
            return (
              sellerId === loggedUser?.id ||
              String(sellerId) === String(loggedUser?.id) ||
              sellerId === loggedUser?.email
            );
          })
        : list;

      setAuctions(visibleAuctions);

      // Load transactions so seller/admin can access invoice/PDF
      let txns = [];
      try {
        if (isAdmin) {
          txns = await transactionService.getAllTransactions();
        } else if (isSeller) {
          const sellerId = getUserIdentifier();
          if (sellerId != null) {
            txns = await transactionService.getTransactionsBySeller(sellerId);
          }
        }
        if (!Array.isArray(txns)) txns = [];
      } catch {
        txns = [];
      }

      const txnMap = {};
      txns.forEach((t) => {
        if (t?.auctionId == null) return;
        txnMap[t.auctionId] = t;
      });
      setTxnByAuctionId(txnMap);

      const bidderCache = new Map();

      const bidGroups = await runBatched(
        visibleAuctions,
        5,
        async (auction) => {
          let bids = [];
          try {
            bids = await biddingService.getBidsForAuction(auction.id);
            if (!Array.isArray(bids)) bids = [];
          } catch {
            bids = [];
          }

          const enriched = await Promise.all(
            bids.map(async (b) => {
              const bidderId = b?.bidderId ?? b?.bidder;
              let bidderDisplay = bidderId || "--";

              if (bidderId && typeof bidderId === "string" && bidderId.includes("@")) {
                bidderDisplay = bidderId;
              } else if (bidderId != null) {
                try {
                  if (!bidderCache.has(bidderId)) {
                    const user = await userService.getUserById(bidderId);
                    bidderCache.set(bidderId, user);
                  }
                  const user = bidderCache.get(bidderId);
                  bidderDisplay = user?.name || user?.email || String(bidderId);
                } catch {
                  bidderDisplay = String(bidderId);
                }
              }

              return {
                ...b,
                _bidderDisplay: bidderDisplay,
                _bidAmount: Number(b?.bidAmount ?? b?.amount ?? 0),
                _bidTime: b?.bidTime || b?.time,
              };
            })
          );

          enriched.sort((a, b) => new Date(b._bidTime) - new Date(a._bidTime));
          return [auction.id, enriched];
        }
      );

      const next = {};
      bidGroups.forEach(([auctionId, bids]) => {
        next[auctionId] = bids;
      });
      setBidsByAuctionId(next);
    } catch (err) {
      const msg = err?.error || err?.message || "Failed to load bidding details";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [getUserIdentifier, isAdmin, isSeller, loggedUser?.email, loggedUser?.id]);

  useEffect(() => {
    if (!loggedUser) {
      alert("Please login first");
      navigate("/user-login");
      return;
    }

    if (!isAdmin && !isSeller) {
      alert("Bidding Details is available for admin/seller only");
      navigate("/");
      return;
    }

    fetchBiddingDetails();
  }, [fetchBiddingDetails, isAdmin, isSeller, loggedUser, navigate]);

  const topRows = useMemo(() => {
    return auctions.map((auction) => {
      const bids = bidsByAuctionId[auction.id] || [];
      const highest = bids.reduce(
        (best, cur) => (cur._bidAmount > (best?._bidAmount ?? -1) ? cur : best),
        null
      );

      const transaction = txnByAuctionId[auction.id] || null;

      const title = auction.title || auction.name || "--";
      const startingPrice = auction.startingPrice ?? auction.startPrice ?? "--";
      const endTime = auction.endTime || auction.endDate;
      const serverStatus = String(auction.status || "").toUpperCase();

      let displayStatus = "Ongoing";
      if (serverStatus === "CLOSED" || serverStatus === "CANCELLED") displayStatus = "Closed";
      else if (serverStatus === "ENDED") displayStatus = "Ended";
      else if (endTime && new Date(endTime) <= new Date()) displayStatus = "Ended";

      return {
        id: auction.id,
        title,
        category: auction.category || "--",
        startingPrice,
        highestBid: highest?._bidAmount ?? null,
        highestBidder: highest?._bidderDisplay ?? null,
        endTime,
        displayStatus,
        transaction,
      };
    });
  }, [auctions, bidsByAuctionId, txnByAuctionId]);

  const goInvoice = useCallback(
    (transaction) => {
      if (!transaction?.id) return;
      navigate(`/invoice/${transaction.id}`);
    },
    [navigate]
  );

  const downloadInvoicePDF = useCallback(
    async (transaction, rowFallback) => {
      if (!transaction?.id) return;
      try {
        const invoice = await invoiceService.getInvoiceByTransaction(transaction.id);
        if (invoice && invoice.id) {
          await invoiceService.downloadInvoicePDF(invoice.id);
        } else {
          await invoiceService.downloadInvoicePDFByTransaction(transaction.id);
        }
      } catch (err) {
        // Client-side fallback
        try {
          const txn = await transactionService.getTransactionById(transaction.id);
          const auction = await auctionService.getAuctionById(txn.auctionId);
          let buyer = null;
          let seller = null;
          try {
            buyer = await userService.getUserById(txn.buyerId);
          } catch {
            buyer = null;
          }
          try {
            seller = await userService.getUserById(txn.sellerId);
          } catch {
            seller = null;
          }

          const invoiceView = {
            ...txn,
            auctionTitle: auction?.title || auction?.name || rowFallback?.title || "Unknown Item",
            buyerName: buyer?.name || txn.buyerId,
            buyerEmail: buyer?.email || txn.buyerId,
            buyerAddress: buyer?.address || "",
            sellerName: seller?.name || txn.sellerId,
            sellerEmail: seller?.email || txn.sellerId,
            itemName: auction?.title || auction?.name || rowFallback?.title || "Unknown Item",
            category: auction?.category || rowFallback?.category,
          };

          downloadInvoicePdf(invoiceView, `Invoice-INV-${txn.id}.pdf`);
        } catch {
          const msg = err?.error || err?.message || "Failed to download invoice PDF";
          alert(msg);
        }
      }
    },
    []
  );

  return (
    <div className="page-content">
      <div className="table-container">

        {loading && <div style={{ marginBottom: 10 }}>Loading bidding details...</div>}
        {error && <div style={{ color: "red", marginBottom: 10 }}>{error}</div>}

        {/* ================= TOP BIDDERS ================= */}
        <h2 className="page-heading">Top Bidders for Each Auction</h2>

        <table className="auction-table">
          <thead>
            <tr>
              <th>Auction ID</th>
              <th>Item Name</th>
              <th>Category</th>
              <th>Starting Price</th>
              <th>Highest Bid</th>
              <th>Winning Bidder</th>
              <th>Status</th>
              <th>Invoice</th>
            </tr>
          </thead>

          <tbody>
            {topRows.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td>{row.title}</td>
                <td>{row.category}</td>
                <td>{row.startingPrice}</td>
                <td className="price">{row.highestBid ?? row.startingPrice}</td>
                <td>{row.highestBidder ?? "No Bids Yet"}</td>
                <td>
                  <span className={`status ${row.displayStatus.toLowerCase()}`}>
                    {row.displayStatus}
                  </span>
                </td>
                <td>
                  {row.transaction?.id ? (
                    <>
                      <button
                        className="small-btn"
                        onClick={() => goInvoice(row.transaction)}
                        style={{ marginRight: 6 }}
                      >
                        VIEW
                      </button>
                      <button
                        className="small-btn"
                        onClick={() => downloadInvoicePDF(row.transaction, row)}
                      >
                        PDF
                      </button>
                    </>
                  ) : (
                    <span style={{ color: "#999", fontStyle: "italic" }}>--</span>
                  )}
                </td>
              </tr>
            ))}

            {!loading && auctions.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: 16 }}>
                  No auctions found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* ================= ALL BIDDERS ================= */}
        <h2 className="page-heading" style={{ marginTop: "40px" }}>
          All Bidders for Each Auction
        </h2>

        {auctions.map((auction) => {
          const auctionBids = bidsByAuctionId[auction.id] || [];

          if (auctionBids.length === 0) return null;

          return (
            <div key={auction.id} className="bid-group">
              <h3>
                Bidding Details for {auction.title || auction.name || "--"} (ID: {auction.id})
              </h3>

              <table className="auction-table">
                <thead>
                  <tr>
                    <th>Bidder Email</th>
                    <th>Bid Amount</th>
                    <th>Bid Time</th>
                  </tr>
                </thead>

                <tbody>
                  {auctionBids.map((bid, index) => (
                    <tr key={index}>
                      <td>{bid._bidderDisplay}</td>
                      <td className="price">{bid._bidAmount}</td>
                      <td>{formatDateTime(bid._bidTime)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}

      </div>
    </div>
  );
}

export default BiddingDetails;
