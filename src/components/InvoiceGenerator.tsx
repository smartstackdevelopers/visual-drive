import { Button } from "@/components/ui/button";
import { FileDown } from "lucide-react";
import { safeFormatDate } from "@/lib/utils";

const esc = (s: unknown): string =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

interface InvoiceData {
  bookingId: string;
  studentName: string;
  instructorName: string;
  bookingDate: string;
  bookingTime: string;
  duration: number;
  price: number;
  status: string;
}

const generateInvoiceHTML = (invoice: InvoiceData) => `
<!DOCTYPE html>
<html>
<head>
<style>
  body { font-family: 'Segoe UI', sans-serif; margin: 0; padding: 40px; color: #1a1a2e; }
  .invoice-box { max-width: 700px; margin: auto; border: 1px solid #e2e8f0; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
  .brand { font-size: 28px; font-weight: 800; color: #0a55b8; }
  .invoice-title { text-align: right; }
  .invoice-title h2 { margin: 0; font-size: 22px; color: #4a5568; }
  .invoice-title p { margin: 4px 0 0; color: #718096; font-size: 13px; }
  .details { display: flex; justify-content: space-between; margin-bottom: 32px; }
  .details div { font-size: 13px; line-height: 1.8; }
  .details strong { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #a0aec0; margin-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  th { background: #f7fafc; text-align: left; padding: 12px 16px; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #718096; border-bottom: 2px solid #e2e8f0; }
  td { padding: 14px 16px; border-bottom: 1px solid #edf2f7; font-size: 14px; }
  .total-row td { font-weight: 700; font-size: 16px; border-top: 2px solid #e2e8f0; border-bottom: none; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 12px; color: #a0aec0; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 9999px; font-size: 11px; font-weight: 600; }
  .badge-completed { background: #c6f6d5; color: #22543d; }
  .badge-confirmed { background: #bee3f8; color: #2a4365; }
</style>
</head>
<body>
<div class="invoice-box">
  <div class="header">
    <div class="brand">Visual Drive</div>
    <div class="invoice-title">
      <h2>VAT Receipt & Invoice</h2>
      <p>#${esc(invoice.bookingId.slice(0, 8).toUpperCase())}</p>
      <p>${safeFormatDate(new Date().toISOString(), "dd MMM yyyy")}</p>
    </div>
  </div>
  <div class="details">
    <div>
      <strong>Billed To</strong>
      ${esc(invoice.studentName)}
    </div>
    <div>
      <strong>Instructor</strong>
      ${esc(invoice.instructorName)}
    </div>
    <div>
      <strong>Status</strong>
      <span class="badge ${invoice.status === "completed" ? "badge-completed" : "badge-confirmed"}">${esc(invoice.status)}</span>
    </div>
  </div>
  <table>
    <thead><tr><th>Description</th><th>Date</th><th>Duration</th><th style="text-align:right">Amount</th></tr></thead>
    <tbody>
      <tr>
        <td>Driving lesson with ${esc(invoice.instructorName)}</td>
        <td>${esc(safeFormatDate(invoice.bookingDate, "dd MMM yyyy"))} at ${esc(invoice.bookingTime)}</td>
        <td>${invoice.duration}h</td>
        <td style="text-align:right">£${Number(invoice.price || 0).toFixed(2)}</td>
      </tr>
      <tr class="total-row">
        <td colspan="3">Total (Zero Commission · VAT Included)</td>
        <td style="text-align:right">£${Number(invoice.price || 0).toFixed(2)}</td>
      </tr>
    </tbody>
  </table>
  <div class="footer">
    Visual Drive — UK Driving Lessons Platform · Stripe Escrow Protected<br/>
    This official receipt was generated automatically.
  </div>
</div>
</body>
</html>`;

const InvoiceGenerator = ({ booking }: { booking: InvoiceData }) => {
  const downloadInvoice = () => {
    const html = generateInvoiceHTML(booking);
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 300);
    }
  };

  return (
    <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={downloadInvoice}>
      <FileDown className="h-3 w-3 mr-1" /> Invoice
    </Button>
  );
};

export default InvoiceGenerator;
