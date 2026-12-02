import { useEffect, useState } from "react";
import { collection, getDocs, addDoc, query, where, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "./firebase";

// Course -> Categories mapping
const COURSE_CATEGORIES: any = {
  "BSIT": ["Programming", "Networking", "Database", "Web Development", "Capstone"],
  "BSCS": ["Programming", "Algorithms", "Data Structures", "Artificial Intelligence", "Computer Science"],
  "BSIS": ["Information Systems", "Database", "Programming", "Business Analytics"],
  "BTVTED": ["Technical Vocational", "Electrical", "Electronics", "Computer Hardware", "Teaching"],
  "PUBLIC AD": ["Public Administration", "Governance", "Political Science", "Public Policy"],
  "ENTREP": ["Entrepreneurship", "Business Management", "Marketing", "Finance"],
  "ACCOUNTANCY": ["Accounting", "Auditing", "Taxation", "Finance", "Business Law"],
};

export default function BookReservation() {
  const [books, setBooks] = useState<any[]>([]);
  const [course, setCourse] = useState("");
  const [category, setCategory] = useState("");
  const [selectedBookId, setSelectedBookId] = useState("");
  const [reserveDate, setReserveDate] = useState("");
  const [reservations, setReservations] = useState<any[]>([]);
  const [borrowed, setBorrowed] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getDocs(collection(db, "books")).then(snap => {
      setBooks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    getDocs(collection(db, "borrowedBooks")).then(snap => {
      setBorrowed(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, "reservations"), where("userId", "==", auth.currentUser.uid));
    return onSnapshot(q, snap => {
      setReservations(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
  }, []);

  const courses = [...Object.keys(COURSE_CATEGORIES)];

  // If the book has no course, guess it from its category so it still shows
  const getBookCourse = (book: any) => {
    if (book.course) return book.course;
    for (const c in COURSE_CATEGORIES) {
      if (COURSE_CATEGORIES[c].includes(book.category)) return c;
    }
    return "All";
  };

    const categoriesForCourse = course ? COURSE_CATEGORIES[course] || [] : [];

    const filteredBooks = books.filter(b => {
    const matchCourse = !course || getBookCourse(b) === course;
    const matchCategory = !category || b.category === category;
    return matchCourse && matchCategory;
  });

  const uniqueBooks = filteredBooks.filter(
  (book: any, index: number, self: any[]) =>
    index ===
    self.findIndex(
      (b: any) =>
        b.title?.trim().toLowerCase().replace(/\s+/g, " ") ===
          book.title?.trim().toLowerCase().replace(/\s+/g, " ") &&
        b.author?.trim().toLowerCase() === book.author?.trim().toLowerCase()
    )
);

  const getStatus = (book: any) => {
    const active = borrowed.find(b => b.bookId === book.id && b.status !== "returned");
    if (active) {
      const due = active.dueDate || active.returnDate || "";
      if (due && new Date(due) < new Date()) return { label: "Overdue", color: "#dc3545" };
      return { label: "Borrowed", color: "#ff9800" };
    }
    if (book.copies !== undefined && book.copies <= 0) return { label: "Borrowed", color: "#ff9800" };
    if (book.status === "borrowed") return { label: "Borrowed", color: "#ff9800" };
    if (book.status === "overdue") return { label: "Overdue", color: "#dc3545" };
    return { label: "Available", color: "#28a745" };
  };

  const handleReserve = async () => {
    if (!selectedBookId || !reserveDate) { setMessage("Please select a book and a date!"); return; }
    const book = books.find(b => b.id === selectedBookId);
    await addDoc(collection(db, "reservations"), {
      bookId: book.id, bookTitle: book.title, author: book.author, category: book.category,
      course: getBookCourse(book), date: reserveDate,
      userId: auth.currentUser?.uid, userEmail: auth.currentUser?.email, user: auth.currentUser?.displayName || auth.currentUser?.email, userName: auth.currentUser?.displayName || auth.currentUser?.email,
      status: "pending", createdAt: new Date()
    });
    setMessage(`"${book.title}" reserved for ${reserveDate}!`);
    setSelectedBookId(""); setReserveDate("");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Book Reservation</h2>
      <p>Select your course, then category, then book.</p>

      <h3> Select Course</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 15 }}>
        {courses.map(c => (
          <button key={c} onClick={() => { setCourse(c); setCategory(""); setSelectedBookId(""); }}
            style={{ padding: "12px 20px", borderRadius: 20, border: "none", cursor: "pointer", background: course === c ? "#0096e6" : "#eee", color: course === c ? "white" : "black", fontWeight: "bold" }}>
            {c}
          </button>
        ))}
      </div>

      <h3> Select Category {course && `for ${course}`}</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 15 }}>
        {categoriesForCourse.map((cat: string) => (
          <button key={cat} onClick={() => { setCategory(cat); setSelectedBookId(""); }}
            style={{ padding: "10px 18px", borderRadius: 20, border: "none", cursor: "pointer", background: category === cat ? "#7a1f2b" : "#eee", color: category === cat ? "white" : "black", fontWeight: "bold" }}>
            {cat}
          </button>
        ))}
      </div>

      {!course && <p>Please select a course above!</p>}
      {course && <h3>{course} {category ? `- ${category}` : ""} Books ({filteredBooks.length})</h3>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {filteredBooks.map(book => {
          const s = getStatus(book);
          const isAvailable = s.label === "Available";
          return (
            <div key={book.id} onClick={() => { if (isAvailable) setSelectedBookId(book.id); }}
              style={{ width: 180, border: selectedBookId === book.id ? "3px solid #007bff" : "1px solid #ddd", borderRadius: 10, padding: 12, cursor: isAvailable ? "pointer" : "not-allowed", background: selectedBookId === book.id ? "#e7f1ff" : isAvailable ? "white" : "#f5f5f5", opacity: isAvailable ? 1 : 0.7 }}>
              <b>{book.title}</b><br />
              <small>{book.author}</small><br />
              <small>{book.category} - {getBookCourse(book)}</small><br /><br />
              <span style={{ background: s.color, color: "white", padding: "3px 10px", borderRadius: 12, fontSize: 12, fontWeight: "bold" }}>{s.label}</span><br /><br />
              {selectedBookId === book.id && <b style={{ color: "#007bff" }}>✓ Selected</b>}
            </div>
          );
        })}
      </div>
      {course && filteredBooks.length === 0 && <p>No books found in {course} - {category}.</p>}    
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