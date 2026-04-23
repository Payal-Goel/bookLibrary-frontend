import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../service/api";
import type { Borrow } from "../types/book";
import "../index.css";

export default function BorrowHistory() {
  const navigate = useNavigate();
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "returned">("all");
  const userEmail = localStorage.getItem("userEmail") || "";

  useEffect(() => {
    API.get("/borrows/")
      .then(res => setBorrows(Array.isArray(res.data) ? res.data : (res.data.results ?? [])))
      .catch(err => console.error("Error fetching history:", err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = borrows.filter(b => {
    if (filter === "active") return b.returned_at === null;
    if (filter === "returned") return b.returned_at !== null;
    return true;
  });

  const fmt = (iso: string) =>
    new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

  return (
    <div style={{ maxWidth: "900px", margin: "40px auto", padding: "0 20px" }}>
      <button onClick={() => navigate("/dashboard")} className="btn" style={{ marginBottom: "24px", background: "white", border: "1px solid #e2e8f0" }}>
        ← Back to Dashboard
      </button>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h2 style={{ margin: 0 }}>Borrow History</h2>
        <div style={{ display: "flex", gap: "8px" }}>
          {(["all", "active", "returned"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="btn"
              style={{
                background: filter === f ? "var(--primary)" : "white",
                color: filter === f ? "white" : "var(--text-main)",
                border: "1px solid #e2e8f0",
                textTransform: "capitalize",
                fontSize: "0.85rem",
              }}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--text-muted)" }}>Loading history...</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: "var(--text-muted)" }}>No records found.</p>
      ) : (
        <div className="premium-card" style={{ overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg-main)", borderBottom: "2px solid #e2e8f0" }}>
                {["Book", "Author", "Borrower", "Borrowed At", "Returned At", "Status"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: 700 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((b, i) => (
                <tr
                  key={b.id}
                  style={{ borderBottom: "1px solid #f1f5f9", background: i % 2 === 0 ? "white" : "var(--bg-main)" }}
                >
                  <td style={{ padding: "12px 16px", fontWeight: 600 }}>{b.book_title}</td>
                  <td style={{ padding: "12px 16px", color: "var(--text-muted)" }}>{b.book_author}</td>
                  <td style={{ padding: "12px 16px" }}>
                    {b.user === userEmail ? (
                      <span style={{ color: "#3b82f6", fontWeight: 600 }}>You</span>
                    ) : b.user}
                  </td>
                  <td style={{ padding: "12px 16px", color: "var(--text-muted)", fontSize: "0.9rem" }}>{fmt(b.borrowed_at)}</td>
                  <td style={{ padding: "12px 16px", color: "var(--text-muted)", fontSize: "0.9rem" }}>
                    {b.returned_at ? fmt(b.returned_at) : "—"}
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span className={`badge ${b.returned_at ? 'badge-success' : 'badge-danger'}`}>
                      {b.returned_at ? "Returned" : "Active"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
