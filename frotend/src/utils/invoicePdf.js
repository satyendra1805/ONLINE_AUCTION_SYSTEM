import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const CURRENCY = "INR";

const money = (value) => {
  const n = Number(value);
  if (Number.isNaN(n)) return String(value ?? "0");
  return n.toFixed(2).replace(/\.00$/, "");
};

const safeText = (value) => {
  if (value === null || value === undefined) return "";
  return String(value);
};

export function downloadInvoicePdf(invoice, filename = "invoice.pdf") {
  if (!invoice) throw new Error("Missing invoice data");

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  doc.setFont("helvetica", "normal");

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 40;
  let cursorY = 48;

  doc.setFontSize(18);
  doc.text("INVOICE", marginX, cursorY);

  doc.setFontSize(10);
  cursorY += 18;

  const invoiceId = invoice.invoiceNumber || `INV-${invoice.id}`;
  const dateStr = invoice.transactionDate
    ? new Date(invoice.transactionDate).toLocaleString()
    : new Date().toLocaleString();

  doc.text(`Invoice ID: ${safeText(invoiceId)}`, marginX, cursorY);
  cursorY += 14;
  doc.text(`Transaction ID: ${safeText(invoice.id)}`, marginX, cursorY);
  cursorY += 14;
  doc.text(`Date: ${safeText(dateStr)}`, marginX, cursorY);

  cursorY += 20;

  // Bill To / Seller blocks
  const midX = pageWidth / 2;
  doc.setFontSize(11);
  doc.text("Bill To", marginX, cursorY);
  doc.text("Seller", midX, cursorY);

  doc.setFontSize(10);
  cursorY += 14;
  doc.text(safeText(invoice.buyerName || invoice.buyerId || "--"), marginX, cursorY);
  doc.text(safeText(invoice.sellerName || invoice.sellerId || "--"), midX, cursorY);

  cursorY += 14;
  doc.text(safeText(invoice.buyerEmail || ""), marginX, cursorY);
  doc.text(safeText(invoice.sellerEmail || ""), midX, cursorY);

  cursorY += 14;
  if (invoice.buyerAddress) {
    doc.text(safeText(invoice.buyerAddress), marginX, cursorY, {
      maxWidth: midX - marginX - 10,
    });
  }

  cursorY += 24;

  const qty = 1;
  const unitPrice = Number(invoice.sellingPrice ?? invoice.amount ?? 0);
  const subtotal = unitPrice * qty;
  const taxRate = 0;
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  const formatCurrency = (value) => `${CURRENCY} ${money(value)}`;

  autoTable(doc, {
    startY: cursorY,
    head: [["Description", "Category", "Qty", "Unit Price", "Amount"]],
    body: [
      [
        safeText(invoice.itemName || invoice.auctionTitle || "Item"),
        safeText(invoice.category || "N/A"),
        String(qty),
        formatCurrency(unitPrice),
        formatCurrency(subtotal),
      ],
    ],
    styles: { fontSize: 10, font: "helvetica" },
    headStyles: { fillColor: [46, 204, 113] },
    columnStyles: {
      2: { halign: "right", cellWidth: 40 },
      3: { halign: "right", cellWidth: 90 },
      4: { halign: "right", cellWidth: 90 },
    },
  });

  const tableY = doc.lastAutoTable?.finalY ?? cursorY;
  const totalsX = pageWidth - marginX - 200;
  let totalsY = tableY + 20;

  doc.setFontSize(10);
  doc.text("Subtotal", totalsX, totalsY);
  doc.text(formatCurrency(subtotal), pageWidth - marginX, totalsY, { align: "right" });

  totalsY += 14;
  doc.text("Tax", totalsX, totalsY);
  doc.text(formatCurrency(tax), pageWidth - marginX, totalsY, { align: "right" });

  totalsY += 14;
  doc.text("Payment Status", totalsX, totalsY);
  doc.text(
    safeText(invoice.paymentStatus || "PENDING"),
    pageWidth - marginX,
    totalsY,
    { align: "right" }
  );

  totalsY += 18;
  doc.setFontSize(12);
  doc.text("Total", totalsX, totalsY);
  doc.text(formatCurrency(total), pageWidth - marginX, totalsY, { align: "right" });

  doc.save(filename);
}
