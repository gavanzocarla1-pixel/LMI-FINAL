import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { getAuth } from "firebase/auth";

export default function Borrowed() {
  const [myBooks, setMyBooks] = useState<any[]>([]);
  const user = getAuth().currentUser;

  useEffect(() => {
    if (!user) return;
    // Read from reservations collection, because Book Reservation saves there
    const q = query(collection(db, "reservations"), where("userEmail", "==", user.email));
    const unsub = onSnapshot(q, (snap) => {
      setMyBooks(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [user]);

  return (
    <div style={{ padding: 20 }}>
      <h2>📚 My Borrowed Books</h2>
      <p>Your reserved books: {myBooks.length}</p>

      {myBooks.length === 0 ? (
        <p>You have no reservations yet. Go to Book Reservation!</p>
      ) : (
[...myBooks].sort((a: any, b: any) => (b.date || "").localeCompare(a.date || "")).map(b => (
              <div key={b.id} style={{ border: "1px solid #ddd", padding: 12, marginBottom: 10, borderRadius: 8 }}>
            <b>{b.bookTitle}</b><br />
            {b.author} | {b.course} | {b.date}<br />
            {b.status === "pending" ? (
  <span style={{ background: "#FFF3CD", padding: "4px 10px", borderRadius: 20 }}>🟡 Pending - Waiting for Admin Approval</span>
) : (b.status || "").toLowerCase() === "rejected" ? (
  <span style={{ background: "#F8D7DA", padding: "4px 10px", borderRadius: 20 }}>🔴 Rejected by Admin</span>
) : (
  <span style={{ background: "#D4EDDA", padding: "4px 10px", borderRadius: 20 }}>🟢 Accepted - Approved by Admin!</span>
)}
            )
          </div>
        ))
      )}
    </div>
  );
}