import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { auth } from "../firebase";

export default function Borrowed() {
  const [myBooks, setMyBooks] = useState<any[]>([]);
  const email = auth.currentUser?.email || localStorage.getItem("email") || "";

  useEffect(() => {
    if (!email) return;
    const q = query(collection(db, "reservations"), where("email", "==", email));
    const unsub = onSnapshot(q, (snap) => {
      setMyBooks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [email]);

  const sorted = [...myBooks].sort((a: any, b: any) => (b.date || "").localeCompare(a.date || ""));

  if (myBooks.length === 0) {
    return (
      <div style={{ padding: 20 }}>
        <h2>📚 My Borrowed Books</h2>
        <p>Your reserved books will appear here.</p>
        <p>You have no reservations yet. Go to Book Reservation!</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>📚 My Borrowed Books</h2>
      <p>Your reserved books will appear here.</p>
      {sorted.map(b => (
        <div key={b.id} style={{ border: "1px solid #ddd", padding: 12, marginBottom: 10, borderRadius: 8 }}>
          <b>{b.bookTitle}</b><br />
          {b.author} | {b.course} | {b.date}<br />
          {b.status === "pending" && <span style={{ background: "#FFF3CD", padding: "4px 10px", borderRadius: 20 }}>🟡 Pending - Waiting for Admin Approval</span>}
          {(b.status || "").toLowerCase() === "rejected" && <span style={{ background: "#F8D7DA", padding: "4px 10px", borderRadius: 20 }}>🔴 Rejected by Admin</span>}
          {b.status !== "pending" && (b.status || "").toLowerCase() !== "rejected" && <span style={{ background: "#D4EDDA", padding: "4px 10px", borderRadius: 20 }}>🟢 Accepted - Approved by Admin!</span>}
        </div>
      ))}
    </div>
  );
}