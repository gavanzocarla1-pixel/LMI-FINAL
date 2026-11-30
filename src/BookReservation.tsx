import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, query, where, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "./firebase";

export default function BookReservation() {
  const [books, setBooks] = useState<any[]>([]);
  const [category, setCategory] = useState("");
  const [selectedBookId, setSelectedBookId] = useState("");
  const [reserveDate, setReserveDate] = useState("");
  const [reservations, setReservations] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getDocs(collection(db, "books")).then(snap => {
      setBooks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, "reservations"), where("userId", "==", auth.currentUser.uid));
    return onSnapshot(q, snap => {
      setReservations(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const categories = [...new Set(books.map(b => b.category).filter(Boolean))];
  const filteredBooks = category ? books.filter(b => b.category === category) : [];

  const handleReserve = async () => {
    if (!selectedBookId || !reserveDate) { setMessage("Pili ka muna ng libro at date!"); return; }
    const book = books.find(b => b.id === selectedBookId);
    await addDoc(collection(db, "reservations"), {
      bookId: book.id,
      bookTitle: book.title,
      author: book.author,
      category: book.category,
      date: reserveDate,
      userId: auth.currentUser?.uid,
      userEmail: auth.currentUser?.email,
      status: "pending",
      createdAt: new Date()
    });
    setMessage(`"${book.title}" reserved for ${reserveDate}!`);
    setSelectedBookId("");
    setReserveDate("");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Book Reservation</h2>
      <p>Reserve a book and pick it up at the library.</p>

      <h3>Select Category</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 15 }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => { setCategory(cat); setSelectedBookId(""); }}
            style={{ padding: "10px 18px", borderRadius: 20, border: "none", cursor: "pointer", background: category === cat ? "#7a1f2b" : "#eee", color: category === cat ? "white" : "black", fontWeight: "bold" }}>
            {cat}
          </button>
        ))}
      </div>

      {!category && <p>Pili ka muna ng category sa taas!</p>}
      {category && <h3>{category} Books ({filteredBooks.length})</h3>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {filteredBooks.map(book => (
          <div key={book.id} onClick={() => setSelectedBookId(book.id)}
            style={{ width: 170, border: selectedBookId === book.id ? "3px solid #007bff" : "1px solid #ddd", borderRadius: 10, padding: 12, cursor: "pointer", background: selectedBookId === book.id ? "#e7f1ff" : "white" }}>
            <b>{book.title}</b><br />
            <small>{book.author}</small><br />
            <small>{book.category}</small><br />
            {selectedBookId === book.id && <b style={{ color: "#007bff" }}>✓ Selected</b>}
          </div>
        ))}
      </div>
      {category && filteredBooks.length === 0 && <p>Walang libro sa {category}.</p>}

      {selectedBookId && (
        <div style={{ background: "#f8f9fa", padding: 16, borderRadius: 10, marginTop: 20 }}>
          <label>Reservation Date:</label><br />
          <input type="date" value={reserveDate} onChange={e => setReserveDate(e.target.value)} style={{ padding: 8, marginTop: 6, width: "100%" }} /><br /><br />
          <button onClick={handleReserve} style={{ background: "#0096e6", color: "white", border: "none", padding: "12px 20px", borderRadius: 8, width: "100%", cursor: "pointer" }}>Reserve Book</button>
        </div>
      )}

      {message && <p>{message}</p>}

      <h3>My Reservations ({reservations.length})</h3>
      {reservations.map(r => (
        <div key={r.id} style={{ display: "flex", justifyContent: "space-between", padding: 10, borderBottom: "1px solid #eee" }}>
          <div><b>{r.bookTitle}</b><br /><small>{r.author} - {r.date}</small></div>
          <button onClick={() => deleteDoc(doc(db, "reservations", r.id))} style={{ background: "#dc3545", color: "white", border: "none", borderRadius: 6, padding: "6px 12px" }}>Cancel</button>
        </div>
      ))}
    </div>
  );
}