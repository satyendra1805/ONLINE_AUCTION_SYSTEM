import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Payment.css";
import transactionService from "../../services/transactionService";
import auctionService from "../../services/auctionService";
import userService from "../../services/userService";
import paymentService from "../../services/paymentService";
import notificationService from "../../services/notificationService";

function Payment() {
  const navigate = useNavigate();
  const { transactionId } = useParams();

  const loggedUser = useMemo(
    () => JSON.parse(localStorage.getItem("loggedUser")),
    []
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [transaction, setTransaction] = useState(null);
  const [auction, setAuction] = useState(null);
  const [buyer, setBuyer] = useState(null);
  const [seller, setSeller] = useState(null);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [working, setWorking] = useState(false);
  const [notifyInfo, setNotifyInfo] = useState({ status: "", details: "" });
  const [contact, setContact] = useState({ email: "", phone: "" });

  const normalizedRole = loggedUser?.role?.toLowerCase();

  const isPaid = (status) => {
    const s = String(status || "").toLowerCase();
    return s === "paid" || s === "success" || s === "completed";
  };

  const fetchPaymentContext = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setPaymentUrl("");

      const txn = await transactionService.getTransactionById(transactionId);
      setTransaction(txn);

      const [auc, buyerUser, sellerUser] = await Promise.all([
        auctionService.getAuctionById(txn.auctionId),
        userService.getUserById(txn.buyerId).catch(() => null),
        userService.getUserById(txn.sellerId).catch(() => null),
      ]);

      setAuction(auc);
      setBuyer(buyerUser);
      setSeller(sellerUser);

      setContact({
        email: buyerUser?.email || loggedUser?.email || "",
        phone:
          buyerUser?.phone ||
          buyerUser?.mobile ||
          buyerUser?.phoneNumber ||
          buyerUser?.mobileNumber ||
          "",
      });
    } catch (err) {
      const msg = err?.error || err?.message || "Failed to load payment";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [transactionId, loggedUser?.email]);

  useEffect(() => {
    if (!loggedUser) {
      navigate("/user-login");
      return;
    }

    // Buyers should pay; admins can view; sellers likely shouldn't pay.
    if (normalizedRole === "seller") {
      navigate("/post-auction");
      return;
    }

    fetchPaymentContext();
  }, [loggedUser, normalizedRole, navigate, fetchPaymentContext]);

  const createPaymentLink = useCallback(async () => {
    setWorking(true);
    setError("");
    setNotifyInfo({ status: "", details: "" });
    try {
      const origin = window.location.origin;
      const successUrl = `${origin}/orders`;
      const cancelUrl = `${origin}/payment/${transactionId}`;

      const res = await paymentService.createPaymentLink(transactionId, {
        successUrl,
        cancelUrl,
      });

      const url = res?.url || res?.paymentUrl || res?.link || "";
      if (!url) throw new Error("Payment link not returned by backend");

      setPaymentUrl(url);

      // Ask backend to notify via WhatsApp/email (must be server-side)
      try {
        const res = await notificationService.sendPaymentLink(transactionId, {
          email: contact.email || undefined,
          phone: contact.phone || undefined,
          paymentUrl: url,
          paymentPageUrl: `${origin}/payment/${transactionId}`,
        });
        setNotifyInfo({
          status: "Notification sent",
          details: typeof res === "string" ? res : "Email/WhatsApp request accepted by server.",
        });
      } catch (notifyErr) {
        const details =
          typeof notifyErr === "string"
            ? notifyErr
            : notifyErr?.error || notifyErr?.message || "Unknown notification error";
        setNotifyInfo({
          status: "Notification failed",
          details,
        });
      }

      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      const msg = err?.error || err?.message || "Failed to create payment link";
      setError(msg);
    } finally {
      setWorking(false);
    }
  }, [transactionId, contact.email, contact.phone]);

  const markPaidDemo = useCallback(async () => {
    setWorking(true);
    setError("");
    setNotifyInfo({ status: "", details: "" });
    try {
      const updated = await transactionService.updatePaymentStatus(transactionId, "PAID");
      setTransaction(updated || { ...transaction, paymentStatus: "PAID" });

      try {
        const origin = window.location.origin;
        const res = await notificationService.sendPaymentConfirmation(transactionId, {
          email: contact.email || undefined,
          phone: contact.phone || undefined,
          paymentPageUrl: `${origin}/payment/${transactionId}`,
        });
        setNotifyInfo({
          status: "Confirmation sent",
          details: typeof res === "string" ? res : "Email/WhatsApp confirmation request accepted by server.",
        });
      } catch (notifyErr) {
        const details =
          typeof notifyErr === "string"
            ? notifyErr
            : notifyErr?.error || notifyErr?.message || "Unknown notification error";
        setNotifyInfo({
          status: "Confirmation failed",
          details,
        });
      }

      alert("Payment marked as PAID (demo)");
      navigate("/orders");
    } catch (err) {
      const msg = err?.error || err?.message || "Failed to update payment status";
      setError(msg);
    } finally {
      setWorking(false);
    }
  }, [transactionId, navigate, transaction, contact.email, contact.phone]);

  const paymentPageUrl = `${window.location.origin}/payment/${transactionId}`;
  const buildMessage = useCallback(
    () => {
      const itemTitle = auction?.title || auction?.name || "your auction item";
      const amountText = transaction?.sellingPrice ? `₹ ${transaction.sellingPrice}` : "";
      const link = paymentUrl || paymentPageUrl;
      return `You won the bidding for ${itemTitle}. Amount: ${amountText}. Complete payment here: ${link}`;
    },
    [auction, transaction, paymentUrl, paymentPageUrl]
  );

  const openWhatsApp = useCallback(() => {
    const phone = String(contact.phone || "").replace(/[^0-9]/g, "");
    if (!phone) {
      alert("Add buyer phone number to send WhatsApp link.");
      return;
    }

    const msg = encodeURIComponent(buildMessage());
    window.open(`https://wa.me/${phone}?text=${msg}`, "_blank", "noopener,noreferrer");
  }, [contact.phone, buildMessage]);

  const openEmail = useCallback(() => {
    const email = contact.email || "";
    const subject = encodeURIComponent("Auction payment link");
    const body = encodeURIComponent(buildMessage());
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
  }, [contact.email, buildMessage]);

  if (loading) {
    return (
      <div className="page-content center-page">
        <div className="payment-card">
          <h2>PAYMENT</h2>
          <p>Loading payment details…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-content center-page">
        <div className="payment-card">
          <h2>PAYMENT</h2>
          <p className="error">{error}</p>
          <div className="actions">
            <button className="small-btn" onClick={() => navigate("/orders")}>
              BACK TO ORDERS
            </button>
            <button className="small-btn" onClick={fetchPaymentContext} disabled={working}>
              RETRY
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!transaction) return null;

  const title = auction?.title || auction?.name || `Auction #${transaction.auctionId}`;
  const amount = transaction.sellingPrice;
  const status = transaction.paymentStatus || "PENDING";

  return (
    <div className="page-content center-page">
      <div className="payment-card">
        <h2>COMPLETE PAYMENT</h2>

        <div className="meta">
          <div>
            <div className="label">Transaction</div>
            <div className="value">#{transaction.id}</div>
          </div>
          <div>
            <div className="label">Item</div>
            <div className="value">{title}</div>
          </div>
          <div>
            <div className="label">Amount</div>
            <div className="value price">₹ {amount}</div>
          </div>
          <div>
            <div className="label">Status</div>
            <div className={`value status ${String(status).toLowerCase()}`}>{status}</div>
          </div>
        </div>

        <div className="party">
          <div className="box">
            <div className="box-title">Buyer</div>
            <div>{buyer?.name || buyer?.email || transaction.buyerId}</div>
            <div className="muted">{buyer?.email || ""}</div>
          </div>
          <div className="box">
            <div className="box-title">Seller</div>
            <div>{seller?.name || seller?.email || transaction.sellerId}</div>
            <div className="muted">{seller?.email || ""}</div>
          </div>
        </div>

        {isPaid(status) ? (
          <div className="paid">
            <div className="paid-badge">PAID</div>
            <div className="actions">
              <button className="small-btn" onClick={() => navigate(`/invoice/${transaction.id}`)}>
                VIEW INVOICE
              </button>
              <button className="small-btn" onClick={() => navigate("/orders")}>
                BACK
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="hint">
              Payment link + WhatsApp/email notifications require backend integration (Twilio/WhatsApp + Email provider).
            </p>

            <div className="row g-2 mt-2">
              <div className="col-12 col-md-6">
                <div className="label">Email (for notification)</div>
                <input
                  className="form-control"
                  type="email"
                  value={contact.email}
                  onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                  placeholder="buyer@email.com"
                  disabled={working}
                />
              </div>
              <div className="col-12 col-md-6">
                <div className="label">WhatsApp Number (with country code)</div>
                <input
                  className="form-control"
                  type="tel"
                  value={contact.phone}
                  onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
                  placeholder="919999999999"
                  disabled={working}
                />
              </div>
            </div>

            {notifyInfo.status && (
              <div className="mt-2">
                <div className="small text-dark">{notifyInfo.status}</div>
                {notifyInfo.details && (
                  <div className="small text-muted">{notifyInfo.details}</div>
                )}
              </div>
            )}

            {paymentUrl && (
              <div className="payment-link">
                <div className="label">Payment Link</div>
                <a href={paymentUrl} target="_blank" rel="noreferrer">
                  {paymentUrl}
                </a>
              </div>
            )}

            <div className="actions">
              <button className="submit-btn" onClick={createPaymentLink} disabled={working}>
                {working ? "WORKING…" : "GET PAYMENT LINK"}
              </button>
              <button className="small-btn" onClick={openWhatsApp} disabled={working}>
                WHATSAPP
              </button>
              <button className="small-btn" onClick={openEmail} disabled={working}>
                EMAIL
              </button>
              <button className="small-btn" onClick={markPaidDemo} disabled={working}>
                MARK PAID (DEMO)
              </button>
              <button className="small-btn" onClick={() => navigate("/orders")} disabled={working}>
                BACK
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Payment;
