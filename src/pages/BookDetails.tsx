import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import API from "../service/api";
import type { Book } from "../types/book";
import "../index.css";

export default function BookDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ title: "", author: "", price: "", published_date: "", copies_total: 1 });
  const isAdmin = localStorage.getItem("isAdmin") === "true";

  const fetchBook = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await API.get(`/books/${id}/`);
      setBook(res.data);
      setEditData({
        title: res.data.title,
        author: res.data.author,
        price: res.data.price,
        published_date: res.data.published_date,
        copies_total: res.data.copies_total,
      });
    } catch (err) {
      console.error("Error fetching book:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBook(); }, [id]);

  const borrow = async () => {
    if (!id) return;
    try {
      await API.post(`/books/${id}/borrow/`);
      fetchBook();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || err.response?.data?.error || "Failed to borrow book.");
      } else {
        alert("Failed to borrow book.");
      }
    }
  };

  const returnBook = async () => {
    if (!id) return;
    try {
      await API.post(`/books/${id}/return/`);
      fetchBook();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || err.response?.data?.error || "Failed to return book.");
      } else {
        alert("Failed to return book.");
      }
    }
  };

  const saveEdit = async () => {
    if (!id) return;
    if (!editData.title || !editData.author || !editData.price || !editData.published_date) {
      alert("Please fill in all fields.");
      return;
    }
    try {
      await API.put(`/books/${id}/`, editData);
      setEditing(false);
      fetchBook();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || err.response?.data?.error || "Failed to update book.");
      } else {
        alert("Failed to update book.");
      }
    }
  };

  const deleteBook = async () => {
    if (!id) return;
    if (!window.confirm(`Delete "${book?.title}"? This cannot be undone.`)) return;
    try {
      await API.delete(`/books/${id}/`);
      navigate("/dashboard");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || err.response?.data?.error || "Failed to delete book.");
      } else {
        alert("Failed to delete book.");
      }
    }
  };

  if (loading) return <div style={{ padding: "100px", textAlign: "center" }}>Loading book details...</div>;
  if (!book) return <div style={{ padding: "100px", textAlign: "center" }}>Book not found.</div>;

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "10px", marginBottom: "12px", fontSize: "1rem",
    border: "1px solid #e2e8f0", borderRadius: "8px", boxSizing: "border-box",
  };

  return (
    <div style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px" }}>
      <button onClick={() => navigate(-1)} className="btn" style={{ marginBottom: "20px", background: "white", border: "1px solid #e2e8f0" }}>
        ← Back
      </button>

      <div className="premium-card" style={{ padding: "40px" }}>
        {/* Header row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <span className={`badge ${book.copies_available > 0 ? 'badge-success' : 'badge-danger'}`}>
              {book.copies_available} / {book.copies_total} available
            </span>
            {book.is_borrowed_by_me && (
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#3b82f6", background: "#eff6ff", padding: "2px 8px", borderRadius: "9999px" }}>
                Borrowed by you
              </span>
            )}
            {book.active_borrower_count > 0 && (
              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                {book.active_borrower_count} active borrow{book.active_borrower_count > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {isAdmin && (
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setEditing(!editing)}
                className="btn"
                style={{ background: "white", border: "1px solid #e2e8f0", fontSize: "0.85rem" }}
              >
                {editing ? "Cancel" : "Edit"}
              </button>
              {!editing && (
                <button onClick={deleteBook} className="btn btn-danger" style={{ fontSize: "0.85rem" }}>
                  Delete
                </button>
              )}
            </div>
          )}
        </div>

        {editing ? (
          <div style={{ marginBottom: "24px" }}>
            <input style={inputStyle} value={editData.title} onChange={e => setEditData({ ...editData, title: e.target.value })} placeholder="Title" />
            <input style={inputStyle} value={editData.author} onChange={e => setEditData({ ...editData, author: e.target.value })} placeholder="Author" />
            <input type="number" step="0.01" style={inputStyle} value={editData.price} onChange={e => setEditData({ ...editData, price: e.target.value })} placeholder="Price (₹)" />
            <input type="date" style={inputStyle} value={editData.published_date} onChange={e => setEditData({ ...editData, published_date: e.target.value })} />
            <label style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Total Copies</label>
            <input type="number" min="1" style={inputStyle} value={editData.copies_total} onChange={e => setEditData({ ...editData, copies_total: parseInt(e.target.value) || 1 })} />
            <button onClick={saveEdit} className="btn btn-primary">Save Changes</button>
          </div>
        ) : (
          <>
            <h1 style={{ fontSize: "2.5rem", marginBottom: "8px", marginTop: 0 }}>{book.title}</h1>
            <p style={{ fontSize: "1.4rem", color: "var(--text-muted)", marginBottom: "32px" }}>by {book.author}</p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "40px", padding: "24px", background: "var(--bg-main)", borderRadius: "12px" }}>
              <div>
                <p style={{ margin: "0 0 4px 0", fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: 600 }}>Price</p>
                <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.2rem" }}>₹{book.price}</p>
              </div>
              <div>
                <p style={{ margin: "0 0 4px 0", fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: 600 }}>Published</p>
                <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.2rem" }}>{book.published_date}</p>
              </div>
              <div>
                <p style={{ margin: "0 0 4px 0", fontSize: "0.75rem", textTransform: "uppercase", color: "var(--text-muted)", fontWeight: 600 }}>Copies</p>
                <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.2rem" }}>{book.copies_available} of {book.copies_total} free</p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "16px" }}>
              {book.is_borrowed_by_me ? (
                <button onClick={returnBook} className="btn btn-warning" style={{ padding: "14px 28px", fontSize: "1rem" }}>
                  Return Book
                </button>
              ) : book.copies_available > 0 ? (
                <button onClick={borrow} className="btn btn-primary" style={{ padding: "14px 28px", fontSize: "1rem" }}>
                  Borrow this Book
                </button>
              ) : (
                <button disabled className="btn" style={{ padding: "14px 28px", fontSize: "1rem", background: "#f1f5f9", cursor: "not-allowed" }}>
                  No Copies Available
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
