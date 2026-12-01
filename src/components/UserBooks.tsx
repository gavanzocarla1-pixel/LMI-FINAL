import { useEffect, useState } from "react";
import { collection, onSnapshot, addDoc } from "firebase/firestore";
import { db } from "../firebase";

interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  course?: string;
  status: string;
  isbn?: string;
  borrowedBy?: string;
  dueDate?: string;
}


const getBookStatus = (book: Book) => {
  const status = (book.status || "Available").toLowerCase();
  if (status === "borrowed" && book.dueDate) {
    if (new Date(book.dueDate).getTime() < Date.now()) return "Overdue";
    return "Borrowed";
  }
  if (status === "borrowed") return "Borrowed";
  return "Available";
};

export default function UserBooks({ studentName }: { studentName: string }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  useEffect(() => {
  const load = async () => {
    const { getDocs } = await import("firebase/firestore");
    const snap = await getDocs(collection(db, "books"));
    setBooks(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Book, "id">) })));
  };
  load();
}, []);

  const uniqueBooks = Array.from(
    new Map(
      books.map((b) => [
`${(b.title || "").toLowerCase().trim()}|${(b.author || "").toLowerCase().trim()}|${(b.category || "").toLowerCase().trim()}|${(b as any).course || ""}`,        b,
      ])
    ).values()
  );

  const categories = ["All Categories", ...new Set(books.map((b) => b.category).filter(Boolean))];

  const filtered = uniqueBooks.filter((book) => {
const matchSearch = (book.title || "").toLowerCase().includes((search || "").toLowerCase()) || (book.author || "").toLowerCase().includes((search || "").toLowerCase());
    const matchStatus = statusFilter === "All Status" ? true : getBookStatus(book) === statusFilter;
    const matchCategory = categoryFilter === "All Categories" ? true : book.category === categoryFilter;
    return matchSearch && matchStatus && matchCategory;
  });

  const handleRequest = async (book: Book) => {
    if (!studentName) return alert("Please enter your name first!");
    await addDoc(collection(db, "requests"), {
      studentName, bookId: book.id, bookTitle: book.title, author: book.author, category: book.category, status: "Pending", createdAt: new Date(),
    });
    alert(`You requested ${book.title}!`);
  };

  return (
    <div style={{ padding: 20, background: "#f6f7f9", minHeight: "100vh" }}>
      <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0 }}>All Books</h1>
      <p style={{ color: "#666" }}>{filtered.length} book(s) found</p>

      <div style={{ display: "flex", gap: 10, margin: "16px 0" }}>
        <input placeholder="🔍 Search by title or author..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ flex: 1, padding: "12px 14px", borderRadius: 10, border: "1px solid #ddd", background: "white" }} />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: "12px", borderRadius: 10, border: "1px solid #ddd", background: "white" }}>
          <option>All Status</option><option>Available</option><option>Borrowed</option><option>Overdue</option>
        </select>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} style={{ padding: "12px", borderRadius: 10, border: "1px solid #ddd", background: "white" }}>
          {categories.map((c) => (<option key={c}>{c}</option>))}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {filtered.map((book) => {
          const realStatus = getBookStatus(book);
          const isAvailable = realStatus === "Available";
          const color = realStatus === "Available" ? "#16a34a" : realStatus === "Borrowed" ? "#ea580c" : "#dc2626";
          const bg = realStatus === "Available" ? "#dcfce7" : realStatus === "Borrowed" ? "#ffedd5" : "#fee2e2";
          const label = realStatus === "Available" ? "● Available" : realStatus === "Borrowed" ? `● Borrowed ${book.borrowedBy ? `by ${book.borrowedBy}` : ""}` : `● Overdue ${book.dueDate ? `- Due ${book.dueDate}` : ""}`;

          return (
            <div key={book.id} style={{ background: "white", borderRadius: 12, overflow: "hidden", border: "1px solid #eee" }}>
              <div style={{ background: "#991b1b", height: 150, display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 56, fontWeight: 800 }}>
                (book.title. || "?").charAt(0)
              </div>
              <div style={{ padding: 16 }}>
                <h3 style={{ margin: 0 }}>{book.title}</h3>
                <p style={{ color: "#666", margin: "8px 0" }}>by {book.author}</p>
                <p style={{ color: "#999", fontSize: 13, margin: 0 }}>{book.category} • {book.isbn || "No ISBN"}</p>
                <br />
                <span style={{ padding: "4px 10px", borderRadius: 20, background: bg, color, fontSize: 12, fontWeight: 700 }}>{label}</span>
                <br /><br />
                <button
                  onClick={() => handleRequest(book)}
                  disabled={!isAvailable}
                  style={{ background: isAvailable ? "#991b1b" : "#ccc", color: "white", border: "none", padding: "8px 18px", borderRadius: 6, cursor: isAvailable ? "pointer" : "not-allowed", fontWeight: 700 }}
                >
                  {isAvailable ? "Request" : realStatus === "Borrowed" ? "Not Available" : "Overdue - Cannot Request"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}