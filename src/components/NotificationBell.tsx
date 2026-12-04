import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../firebase";

type Reservation = {
  id: string;
  userEmail?: string;
  email?: string;
  user?: string;
  bookTitle?: string;
  title?: string;
  status?: string;
};

export default function NotificationBell() {
  const [notifs, setNotifs] = useState<Reservation[]>([]);
  const [email, setEmail] = useState<string>("");
  const [open, setOpen] = useState<boolean>(false);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setEmail(user?.email || "");
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!email) return;
    const isAdmin = email.toLowerCase().includes("admin");
    const myEmail = email.toLowerCase();

    // Kunin lahat ng reservations, wag na mag-where para hindi magkamali sa field name
    const unsub = onSnapshot(collection(db, "reservations"), (snap) => {
      const all: Reservation[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Reservation, "id">),
      }));

      if (isAdmin) {
        // Admin: lahat ng pending, kahit Pending, PENDING, pending pa
        setNotifs(all.filter((n) => (n.status || "").toLowerCase() === "pending"));
      } else {
        // User: sa akin lang, kahit userEmail, email, o user pa yung field
        const mine = all.filter((n) => {
          const owner = (n.userEmail || n.email || n.user || "").toLowerCase();
          return owner === myEmail;
        });
        // Tapos approved / accepted / rejected lang, kahit malaki o maliit yung letra
        const done = mine.filter((n) => {
          const s = (n.status || "").toLowerCase();
          return s === "approved" || s === "accepted" || s === "rejected" || s === "declined";
        });
        setNotifs(done);
      }
    });
    return () => unsub();
  }, [email]);

  if (!email) return null;
  const isAdmin = email.toLowerCase().includes("admin");

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{ background: "#facc15", width: "32px", height: "32px", borderRadius: "50%", fontSize: "16px", border: "none", cursor: "pointer", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", padding: "0", lineHeight: "1" }}
      >
        🔔
        {notifs.length > 0 && (
          <span style={{ position: "absolute", top: "-4px", right: "-4px", background: "red", color: "white", borderRadius: "50%", fontSize: "10px", minWidth: "16px", height: "16px", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 3px", fontWeight: "bold" }}>
            {notifs.length}
          </span>
        )}
      </button>

      {open && (
        <div style={{ position: "absolute", right: "0", top: "40px", width: "300px", background: "white", color: "black", borderRadius: "10px", boxShadow: "0 4px 20px rgba(0,0,0,0.3)", padding: "12px", zIndex: 100 }}>
          <b>{isAdmin ? "New Borrow Requests" : "Your Borrow Status"}</b>
          {notifs.length === 0 ? (
            <p style={{ fontSize: "13px" }}>No new notifications.</p>
          ) : (
            notifs.map((n) => (
              <div key={n.id} style={{ borderBottom: "1px solid #eee", padding: "8px 0", fontSize: "13px" }}>
                {isAdmin ? (
                  <span>📚 <b>{n.userEmail || n.email || n.user}</b> requested to borrow <b>{n.bookTitle || n.title}</b> - Pending</span>
                ) : (
                  <span>📚 <b>{n.bookTitle || n.title}</b> - {(n.status || "").toLowerCase() === "rejected" || (n.status || "").toLowerCase() === "declined" ? "❌ Rejected by Admin" : "✅ Approved by Admin"}</span>
                )}
              </div>
            ))
          )}
          <button onClick={() => setOpen(false)} style={{ marginTop: "8px", width: "100%", padding: "6px", borderRadius: "6px", border: "none", cursor: "pointer" }}>Close</button>
        </div>
      )}
    </div>
  );
}