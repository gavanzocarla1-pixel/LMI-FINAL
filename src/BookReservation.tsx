import { useState } from "react";

type Book = {
  id: string;
  title: string;
  author: string;
  category: string;
  status: string;
};

const books: Book[] = [
  { id: "1", title: "MySQL Crash Course", author: "Ben Forta", category: "Database", status: "Available" },
  { id: "2", title: "Clean Code", author: "Robert C. Martin", category: "Programming", status: "Available" },
  { id: "3", title: "Introduction to Algorithms", author: "Cormen", category: "Programming", status: "Borrowed" },
  { id: "4", title: "Database System Concepts", author: "Silberschatz", category: "Database", status: "Overdue" },
  { id: "5", title: "Python Programming", author: "John Zelle", category: "Programming", status: "Available" },
];

export default function BookReservation() {
  const [category, setCategory] = useState("");
  const [selectedBookId, setSelectedBookId] = useState("");
  const [reserveDate, setReserveDate] = useState("");
  const [reservations, setReservations] = useState<{ book: Book; date: string }[]>([]);
  const [message, setMessage] = useState("");

  const categories = [...new Set(books.map((b) => b.category))];
  const filteredBooks = category ? books.filter((b) => b.category === category) : [];

  const handleReserve = () => {
    const book = books.find((b) => b.id === selectedBookId);
    if (!category || !book) {
      setMessage("Please select a category and a book.");
      return;
    }
    if (!reserveDate) {
      setMessage("Please select a reservation date.");
      return;
    }
    if (reservations.some((r) => r.book.id === book.id)) {
      setMessage("This book is already reserved.");
      return;
    }
    setReservations([...reservations, { book, date: reserveDate }]);
    setMessage(`"${book.title}" reserved for ${reserveDate}!`);
    setSelectedBookId("");
    setReserveDate("");
  };

  const handleCancel = (id: string) => {
    setReservations(reservations.filter((r) => r.book.id !== id));
  };

  return (
    <div style={{ maxWidth: "500px", margin: "0 auto", padding: "20px", fontFamily: "sans-serif" }}>
      <h2>Book Reservation</h2>
      <p>Reserve a book and pick it up at the library.</p>

      <label>Select Category:</label><br />
      <select
        value={category}
        onChange={(e) => { setCategory(e.target.value); setSelectedBookId(""); }}
        style={{ width: "100%", padding: "10px", margin: "5px 0 15px" }}
      >
        <option value="">-- Select Category --</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>

      <label>Select Book:</label><br />
      <select
        value={selectedBookId}
        onChange={(e) => setSelectedBookId(e.target.value)}
        style={{ width: "100%", padding: "10px", margin: "5px 0 15px" }}
      >
        <option value="">-- Select Book --</option>
        {filteredBooks.map((b) => {
        const isNotAvailable = (b.status || "").toLowerCase() === "borrowed" || (b.status || "").toLowerCase() === "overdue";
          return (
            <option key={b.id} value={b.id} disabled={isNotAvailable}>
              {b.title} by {b.author} {isNotAvailable ? "- Not Available" : "- Available"}
            </option>
          );
        })}
      </select>

      <label>Reservation Date:</label><br />
      <input
        type="date"
        value={reserveDate}
        onChange={(e) => setReserveDate(e.target.value)}
        style={{ width: "100%", padding: "10px", margin: "5px 0 15px" }}
      />

      <button
        onClick={handleReserve}
        style={{ width: "100%", background: "#2563eb", color: "white", padding: "12px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}
      >
        Reserve Book
      </button>

      {message && <p style={{ background: "#e0f2fe", padding: "10px", borderRadius: "8px" }}>{message}</p>}

      <h3>My Reservations ({reservations.length})</h3>
      {reservations.length === 0 ? (
        <p>No reservations yet.</p>
      ) : (
        reservations.map((r) => (
          <div key={r.book.id} style={{ border: "1px solid #ddd", padding: "10px", borderRadius: "8px", marginBottom: "10px", display: "flex", justifyContent: "space-between" }}>
            <div>
              <b>{r.book.title}</b><br />
              <span>{r.book.author} - {r.date}</span>
            </div>
            <button onClick={() => handleCancel(r.book.id)} style={{ background: "#ef4444", color: "white", border: "none", borderRadius: "6px", padding: "5px 10px", cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        ))
      )}
    </div>
  );
}