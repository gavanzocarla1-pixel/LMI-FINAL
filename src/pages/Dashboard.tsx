import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, onSnapshot, } from "firebase/firestore";
import { db, auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import type { Book } from "../components/BookCard";
import BookCard from "../components/BookCard";
import StatsCard from "../components/StatsCard";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);


useEffect(() => {
  const unsubAuth = onAuthStateChanged(auth, (user) => {
    if (user?.email === "admin@library.com") {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
    }
  });
  return () => unsubAuth();
}, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "books"), (snap) => {
      setBooks(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Book)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleDelete = async (id: string) => {
    await deleteDoc(doc(db, "books", id));
  };

  if (loading) return <div className="loading">Loading books...</div>;

  
const uniqueBooks = books.filter((b, index, self) =>
  index === self.findIndex((x) => (x?.title ?? "").toLowerCase().trim() === (b?.title ?? "").toLowerCase().trim())
);

const total = uniqueBooks.length;
const available = uniqueBooks.filter((b) => b.status === "Available").length;
const borrowed = uniqueBooks.filter((b) => b.status === "Borrowed").length;
const overdue = uniqueBooks.filter((b) => b.status === "Overdue").length;

  return (
    <div className="container">
      <h2 className="page-title">Library Overview</h2>
      <p className="page-subtitle">Welcome back! Here's your library at a glance.</p>
      
      <div className="stats-grid">
        <StatsCard title="Total Books" value={total} />
        <StatsCard title="Available" value={available} />
        <StatsCard title="Borrowed" value={borrowed} />
        <StatsCard title="Overdue" value={overdue} />
      </div>

      <h3 style={{ marginBottom: "14px" }}>Recent Books</h3>
      {books.length === 0 ? (
        <div className="empty">
          <p>No books yet. Add your first book!</p>
          <br />
          {isAdmin && (
          <button className="btn btn-primary" onClick={() => navigate("/add")}>+ Add Book</button>
          )}
        </div>
      ) : (
        <div className="books-grid">
          {books.slice(0, 6).map((book) => (
  <BookCard key={book.id} book={book} isAdmin={isAdmin} onEdit={(b: any) => navigate(`/add?id=${b.id}`)} onDelete={handleDelete}/>
))}
        </div>
      )}
    </div>
  );
}