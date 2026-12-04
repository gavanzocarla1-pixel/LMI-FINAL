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
  const [readIds, setReadIds] = useState<string[]>([]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setEmail(user?.email || "");
    });
    return () => unsubAuth();
  }, []);

  // Kunin yung mga nabasa na galing sa localStorage
  useEffect(() => {
    if (!email) return;
    const saved = localStorage.getItem("read_notifs_" + email);
    if (saved) {
      try {
        setReadIds(JSON.parse(saved));
      } catch {
        setReadIds([]);
      }
    } else {
      setReadIds([]);
    }
  }, [email]);

  useEffect(() => {
    if (!email) return;
    const isAdmin = email.toLowerCase().includes("admin");
    const myEmail = email.toLowerCase();

    const unsub = onSnapshot(collection(db, "reservations"), (snap) => {
      const all: Reservation[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Reservation, "id">),
      }));

      if (isAdmin) {
        setNotifs(all.filter((n) => (n.status || "").toLowerCase() === "pending"));
      } else {
        const mine = all.filter((n) => {
          const owner = (n.userEmail || n.email || n.user || "").toLowerCase();
          return owner === myEmail;
        });
        const done = mine.filter((n) => {
          const s = (n.status || "").toLowerCase();
          return s === "approved" || s === "accepted" || s === "rejected" || s === "declined";
        });
        setNotifs(done);
      }
    });
    return () => unsub();
  }, [email]);

  // Pag binuksan yung bell, mark as read lahat
  const handleToggle = () => {
    if (!open) {
      const allIds = notifs.map((n) => n.id);
      const newRead = Array.from(new Set([...readIds, ...allIds]));
      setReadIds(newRead);
      localStorage.setItem("read_notifs_" + email, JSON.stringify(newRead));
    }
    setOpen(!open);
  };

  if (!email) return null;
  const isAdmin = email.toLowerCase().includes("admin");

  // Yung pulang number, yung hindi pa lang nababasa
  const unreadCount = notifs.filter((n) => !readIds.includes(n.id)).length;
  const visibleNotifs = notifs.filter((n) => !readIds.includes(n.id));

  return (
    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
      <button
        onClick={handleToggle}
        style={{ background: "#facc15", width: "32px", height: "32px", borderRadius: "50%", fontSize: "16px", border: "none", cursor: "pointer", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", padding: "0", lineHeight: "1" }}
      >
        🔔
        {unreadCount > 0 && (
          <span style={{ position: "absolute", top: "-4px", right: "-4px", background: "red", color: "white", borderRadius: "50%", fontSize: "10px", minWidth: "16px", height: "16px", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 3px", fontWeight: "bold" }}>
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div style={{ position: "absolute", right: "0", top: "40px", width: "300px", background: "white", color: "black", borderRadius: "10px", boxShadow: "0 4px 20px rgba(0,0,0,0.3)", padding: "12px", zIndex: 100 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <b>{isAdmin ? "New Borrow Requests" : "Your Borrow Status"}</b>
            {visibleNotifs.length > 0 && (
              <button
                onClick={() => {
                  const allIds = notifs.map((n) => n.id);
                  const newRead = Array.from(new Set([...readIds, ...allIds]));
                  setReadIds(newRead);
                  localStorage.setItem("read_notifs_" + email, JSON.stringify(newRead));
                }}
                style={{ background: "none", border: "none", color: "#2563eb", fontSize: "12px", cursor: "pointer" }}
              >
                Mark all as read
              </button>
            )}
          </div>

          {visibleNotifs.length === 0 ? (
            <p style={{ fontSize: "13px" }}>No new notifications.</p>
          ) : (
            visibleNotifs.map((n) => {
              const isUnread = !readIds.includes(n.id);
              return (
                <div key={n.id} style={{ borderBottom: "1px solid #eee", padding: "8px 0", fontSize: "13px", background: isUnread ? "#eff6ff" : "white", borderRadius: "6px", paddingLeft: "6px" }}>
                  {isAdmin ? (
                    <span>📚 <b>{n.userEmail || n.email || n.user}</b> requested to borrow <b>{n.bookTitle || n.title}</b> - Pending {isUnread && <span style={{ color: "red", fontSize: "11px", fontWeight: "bold" }}> • NEW</span>}</span>
                  ) : (
                    <span>📚 <b>{n.bookTitle || n.title}</b> - {(n.status || "").toLowerCase() === "rejected" || (n.status || "").toLowerCase() === "declined" ? "❌ Rejected by Admin" : "✅ Approved by Admin"} {isUnread && <span style={{ color: "red", fontSize: "11px", fontWeight: "bold" }}> • NEW</span>}</span>
                  )}
                </div>
              );
            })
          )}
          <button onClick={() => setOpen(false)} style={{ marginTop: "8px", width: "100%", padding: "6px", borderRadius: "6px", border: "none", cursor: "pointer" }}>Close</button>
        </div>
      )}
    </div>
  );
}