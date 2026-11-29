import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc, onSnapshot, query, orderBy } from "firebase/firestore";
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

  const cleanDuplicates = async () => {
  if (!window.confirm("Burahin ang lahat ng dobleng libro? Mag-iiwan lang ng isa bawat title + author.")) return;
  const snap = await getDocs(collection(db, "books"));
  const seen = new Set<string>();
  let deleted = 0;
  for (const d of snap.docs) {
    const data: any = d.data();
    const key = `${String(data.title || "").trim().toLowerCase()}|${String(data.author || "").trim().toLowerCase()}`;
    if (seen.has(key)) {
      await deleteDoc(doc(db, "books", d.id));
      deleted++;
    } else {
      seen.add(key);
    }
  }
  alert(`Tapos na! Nabura: ${deleted}. Natira: ${seen.size}`);
  window.location.reload();
};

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

  const total = books.length;
  const available = books.filter((b) => b.status === "Available").length;
  const borrowed = books.filter((b) => b.status === "Borrowed").length;
  const overdue = books.filter((b) => b.status === "Overdue").length;

  return (
    <div className="container">
      <h2 className="page-title">Library Overview</h2>
      <p className="page-subtitle">Welcome back! Here's your library at a glance.</p>
      <button onClick={cleanDuplicates} style={{ background: "red", color: "white", padding: "8px 12px", borderRadius: "8px", marginBottom: "12px" }}>
  LINISIN ANG DOBLE
</button>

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
  <BookCard key={book.id} book={book} isAdmin={isAdmin} onEdit={(b) => navigate(`/add?id=${b.id}`)} onDelete={handleDelete}/>
))}
        </div>
      )}
    </div>
  );
}