import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import "./Graph.css";

import auctionService from "../../services/auctionService";
import biddingService from "../../services/biddingService";
import { getJson } from "../../services/storageService";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

function Graph() {
  const navigate = useNavigate();
  const loggedUser = useMemo(() => getJson("loggedUser", null), []);
  const role = loggedUser?.role || localStorage.getItem("role");
  const isAdmin = role === "admin" || role === "ADMIN";
  const isSeller = role === "seller" || role === "SELLER";

  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runBatched = async (items, batchSize, worker) => {
    const results = [];
    for (let i = 0; i < items.length; i += batchSize) {
      // eslint-disable-next-line no-await-in-loop
      const chunk = await Promise.all(items.slice(i, i + batchSize).map(worker));
      results.push(...chunk);
    }
    return results;
  };

  const loadStats = useCallback(async () => {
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

      const rows = await runBatched(visibleAuctions, 6, async (auction) => {
        let bids = [];
        try {
          bids = await biddingService.getBidsForAuction(auction.id);
          if (!Array.isArray(bids)) bids = [];
        } catch {
          bids = [];
        }

        const bidCount = bids.length;
        const highest = bids.reduce((best, cur) => {
          const amount = Number(cur?.bidAmount ?? cur?.amount ?? 0);
          return amount > (best ?? 0) ? amount : best;
        }, 0);

        return {
          label: auction.title || auction.name || String(auction.id),
          bidCount,
          highestBid: highest,
        };
      });

      const labels = rows.map((r) => r.label);
      const bidCounts = rows.map((r) => r.bidCount);
      const highestBids = rows.map((r) => r.highestBid);

      setChartData({
        labels,
        datasets: [
          {
            label: "Total Bids",
            data: bidCounts,
            backgroundColor: "rgba(88, 200, 200, 0.7)",
            borderRadius: 6,
          },
          {
            label: "Highest Bid",
            data: highestBids,
            backgroundColor: "rgba(231, 76, 60, 0.55)",
            borderRadius: 6,
          },
        ],
      });
    } catch (err) {
      const msg = err?.error || err?.message || "Failed to load statistics";
      setError(msg);
      setChartData(null);
    } finally {
      setLoading(false);
    }
  }, [isSeller, loggedUser?.email, loggedUser?.id]);

  useEffect(() => {
    if (!loggedUser) {
      alert("Please login first");
      navigate("/user-login");
      return;
    }

    if (!isAdmin && !isSeller) {
      alert("Statistics are available for admin/seller only");
      navigate("/");
      return;
    }

    loadStats();
  }, [isAdmin, isSeller, loadStats, loggedUser, navigate]);

  const hasData = useMemo(() => {
    return !!chartData && Array.isArray(chartData.labels) && chartData.labels.length > 0;
  }, [chartData]);

  return (
    <div className="page-content">
      <div className="chart-box">
        <h2 className="page-heading">AUCTION BID GRAPH</h2>

        {loading && <div style={{ marginBottom: 10 }}>Loading statistics...</div>}
        {error && <div style={{ color: "red", marginBottom: 10 }}>{error}</div>}

        {hasData ? (
          <Bar
            data={chartData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  display: true,
                },
                tooltip: {
                  enabled: true,
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        ) : (
          <p>No data available</p>
        )}
      </div>
    </div>
  );
}

export default Graph;
