import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { db, auth } from "../firebase";

type Reservation = {
  id: string;
  userEmail?: string;
  bookTitle?: string;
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
    const q = isAdmin
      ? query(collection(db, "reservations"), where("status", "==", "pending"))
      : query(collection(db, "reservations"), where("userEmail", "==", email));

    const unsub = onSnapshot(q, (snap) => {
      const all: Reservation[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Reservation, "id">),
      }));
      if (isAdmin) {
        setNotifs(all);
      } else {
        setNotifs(all.filter((n) => n.status === "accepted" || n.status === "approved" || n.status === "rejected"));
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
        style={{
          background: "#facc15",
          width: "32px",
          height: "32px",
          borderRadius: "50%",
          fontSize: "16px",
          border: "none",
          cursor: "pointer",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0",
          lineHeight: "1",
        }}
      >
        🔔
        {notifs.length > 0 && (
          <span
            style={{
              position: "absolute",
              top: "-4px",
              right: "-4px",
              background: "red",
              color: "white",
              borderRadius: "50%",
              fontSize: "10px",
              minWidth: "16px",
              height: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 3px",
              fontWeight: "bold",
            }}
          >
            {notifs.length}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            right: "0",
            top: "40px",
            width: "300px",
            background: "white",
            color: "black",
            borderRadius: "10px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            padding: "12px",
            zIndex: 100,
          }}
        >
          <b>{isAdmin ? "New Borrow Requests" : "Your Borrow Status"}</b>
          {notifs.length === 0 ? (
            <p style={{ fontSize: "13px" }}>No new notifications.</p>
          ) : (
            notifs.map((n) => (
              <div key={n.id} style={{ borderBottom: "1px solid #eee", padding: "8px 0", fontSize: "13px" }}>
                {isAdmin ? (
                  <span>
                    📚 <b>{n.userEmail}</b> requested to borrow <b>{n.bookTitle}</b> - Pending
                  </span>
                ) : (
                  <span>
                    📚 <b>{n.bookTitle}</b> - {n.status === "rejected" ? "❌ Rejected by Admin" : "✅ Approved by Admin"}
                  </span>
                )}
              </div>
            ))
          )}
          <button
            onClick={() => setOpen(false)}
            style={{ marginTop: "8px", width: "100%", padding: "6px", borderRadius: "6px", border: "none", cursor: "pointer" }}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}