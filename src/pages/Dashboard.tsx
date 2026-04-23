import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import API from "../service/api";
import type { Book } from "../types/book";
import "../index.css";

export default function Dashboard() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "available" | "borrowed">("all");
  const navigate = useNavigate();
  const userEmail = localStorage.getItem("userEmail") || "";
  const isAdmin = localStorage.getItem("isAdmin") === "true";

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const res = await API.get("/books/");
      setBooks(Array.isArray(res.data) ? res.data : (res.data.results ?? []));
      setError(null);
    } catch (err) {
      console.error("Error fetching books:", err);
      setError("Failed to load books. Please make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooks(); }, []);

  const borrowBook = async (id: number) => {
    try {
      await API.post(`/books/${id}/borrow/`);
      fetchBooks();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || err.response?.data?.error || "Failed to borrow book.");
      } else {
        alert("Failed to borrow book.");
      }
    }
  };

  const returnBook = async (id: number) => {
    try {
      await API.post(`/books/${id}/return/`);
      fetchBooks();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || err.response?.data?.error || "Failed to return book.");
      } else {
        alert("Failed to return book.");
      }
    }
  };

  const totalBooks = books.length;
  const totalAvailable = books.filter(b => b.copies_available > 0).length;
  const totalBorrowed = books.filter(b => b.active_borrower_count > 0).length;
  const myBorrowedCount = books.filter(b => b.is_borrowed_by_me).length;

  const filtered = books.filter(b => {
    const matchesSearch =
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === "all" ||
      (filter === "available" && b.copies_available > 0) ||
      (filter === "borrowed" && b.is_borrowed_by_me);
    return matchesSearch && matchesFilter;
  });

  if (loading) return <div style={{ padding: "40px", textAlign: "center" }}>Loading your library...</div>;
  if (error) return (
    <div style={{ padding: "40px", textAlign: "center", color: "var(--danger)" }}>
      {error}<br />
      <button className="btn btn-primary" style={{ marginTop: "10px" }} onClick={fetchBooks}>Retry</button>
    </div>
  );

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" }}>
      {/* Header */}
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "2.5rem" }}>Library Dashboard</h1>
          <p style={{ color: "var(--text-muted)", margin: "5px 0 0 0" }}>Logged in as <strong>{userEmail}</strong></p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <Link to="/history" className="btn" style={{ textDecoration: "none", background: "white", border: "1px solid #e2e8f0" }}>
            Borrow History
          </Link>
          {isAdmin && (
            <Link to="/create" className="btn btn-primary" style={{ textDecoration: "none" }}>
              + Add Book
            </Link>
          )}
          <button onClick={() => { localStorage.clear(); navigate("/"); }} className="btn" style={{ background: "#e2e8f0" }}>
            Logout
          </button>
        </div>
      </header>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "32px" }}>
        {[
          { label: "Total Books", value: totalBooks, color: "#6366f1" },
          { label: "With Copies Available", value: totalAvailable, color: "#22c55e" },
          { label: "Currently Borrowed", value: totalBorrowed, color: "#f59e0b" },
          { label: "Borrowed by Me", value: myBorrowedCount, color: "#3b82f6" },
        ].map(stat => (
          <div key={stat.label} className="premium-card" style={{ padding: "20px", textAlign: "center" }}>
            <p style={{ margin: "0 0 4px 0", fontSize: "2rem", fontWeight: "800", color: stat.color }}>{stat.value}</p>
            <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "28px", alignItems: "center" }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by title or author..."
          style={{ flex: 1, padding: "10px 14px", borderRadius: "8px", border: "1px solid #e2e8f0", fontSize: "1rem", outline: "none" }}
        />
        {(["all", "available", "borrowed"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="btn"
            style={{
              background: filter === f ? "var(--primary)" : "white",
              color: filter === f ? "white" : "var(--text-main)",
              border: "1px solid #e2e8f0",
              textTransform: "capitalize",
            }}
          >
            {f === "borrowed" ? "My Borrows" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Book Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "24px" }}>
        {filtered.length === 0 ? (
          <p style={{ color: "var(--text-muted)" }}>No books match your search.</p>
        ) : (
          filtered.map(b => (
            <BookCard
              key={b.id}
              book={b}
              onBorrow={borrowBook}
              onReturn={returnBook}
              onView={() => navigate(`/book/${b.id}`)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function BookCard({ book, onBorrow, onReturn, onView }: {
  book: Book;
  onBorrow: (id: number) => void;
  onReturn: (id: number) => void;
  onView: () => void;
}) {
  const hasAvailable = book.copies_available > 0;

  return (
    <div className="premium-card" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ padding: "24px", flex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
          <span className={`badge ${hasAvailable ? 'badge-success' : 'badge-danger'}`}>
            {book.copies_available} / {book.copies_total} available
          </span>
          {book.is_borrowed_by_me && (
            <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#3b82f6", background: "#eff6ff", padding: "2px 8px", borderRadius: "9999px" }}>
              Borrowed by you
            </span>
          )}
        </div>
        <h3 style={{ margin: "0 0 8px 0", fontSize: "1.25rem" }}>{book.title}</h3>
        <p style={{ margin: "0 0 6px 0", color: "var(--text-muted)" }}>{book.author}</p>
        {book.active_borrower_count > 0 && !book.is_borrowed_by_me && (
          <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--text-muted)" }}>
            {book.active_borrower_count} person{book.active_borrower_count > 1 ? "s" : ""} currently borrowing
          </p>
        )}
      </div>

      <div style={{ padding: "16px 24px", background: "rgba(0,0,0,0.02)", borderTop: "1px solid rgba(0,0,0,0.05)", display: "flex", gap: "10px" }}>
        {book.is_borrowed_by_me ? (
          <button onClick={() => onReturn(book.id)} className="btn btn-warning" style={{ flex: 1 }}>Return</button>
        ) : hasAvailable ? (
          <button onClick={() => onBorrow(book.id)} className="btn btn-primary" style={{ flex: 1 }}>Borrow</button>
        ) : (
          <button disabled className="btn" style={{ flex: 1, background: "#f1f5f9", cursor: "not-allowed", color: "#94a3b8" }}>Unavailable</button>
        )}
        <button onClick={onView} className="btn" style={{ background: "white", border: "1px solid #e2e8f0" }}>Details</button>
      </div>
    </div>
  );
}
