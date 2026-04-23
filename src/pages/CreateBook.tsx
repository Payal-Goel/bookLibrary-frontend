import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import API from "../service/api";

export default function CreateBook() {
  const navigate = useNavigate();
  const [book, setBook] = useState({ title: "", author: "", price: "", published_date: "", copies_total: "1" });

  const create = async () => {
    if (!book.title || !book.author || !book.price || !book.published_date) {
      alert("Please fill in all fields.");
      return;
    }
    try {
      await API.post("/books/", { ...book, copies_total: parseInt(book.copies_total) || 1 });
      navigate("/dashboard");
    } catch (error) {
      console.error("Error adding book:", error);
      if (axios.isAxiosError(error)) {
        alert(error.response?.data?.detail || error.response?.data?.error || "Failed to add book.");
      } else {
        alert("Failed to add book.");
      }
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "10px", marginBottom: "12px", fontSize: "1rem",
    border: "1px solid #e2e8f0", borderRadius: "8px", boxSizing: "border-box",
  };

  return (
    <div style={{ maxWidth: "480px", margin: "60px auto", padding: "0 20px" }}>
      <button onClick={() => navigate("/dashboard")} className="btn" style={{ marginBottom: "24px", background: "white", border: "1px solid #e2e8f0" }}>
        ← Back
      </button>
      <div className="premium-card" style={{ padding: "32px" }}>
        <h2 style={{ marginTop: 0, marginBottom: "24px" }}>Add New Book</h2>
        <input style={inputStyle} onChange={e => setBook({ ...book, title: e.target.value })} value={book.title} placeholder="Title" />
        <input style={inputStyle} onChange={e => setBook({ ...book, author: e.target.value })} value={book.author} placeholder="Author" />
        <input type="number" step="0.01" style={inputStyle} onChange={e => setBook({ ...book, price: e.target.value })} value={book.price} placeholder="Price (₹)" />
        <input type="date" style={inputStyle} onChange={e => setBook({ ...book, published_date: e.target.value })} value={book.published_date} />
        <label style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Number of Copies</label>
        <input type="number" min="1" style={inputStyle} onChange={e => setBook({ ...book, copies_total: e.target.value })} value={book.copies_total} placeholder="Copies" />
        <button onClick={create} className="btn btn-primary" style={{ width: "100%", padding: "12px", fontSize: "1rem", marginTop: "8px" }}>
          Add Book
        </button>
      </div>
    </div>
  );
}
