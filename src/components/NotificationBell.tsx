import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { db, auth } from "../firebase";

export default function NotificationBell() {
  const [notifs, setNotifs] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setEmail(user?.email || "");
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!email) return;
    const isAdmin = email.toLowerCase().includes("admin");

    // ADMIN: all pending borrow requests
    // USER: only his/her own accepted / rejected requests
    const q = isAdmin
      ? query(collection(db, "reservations"), where("status", "==", "pending"))
      : query(collection(db, "reservations"), where("userEmail", "==", email));

    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (isAdmin) {
        setNotifs(all);
      } else {
        // For user, only show approved / rejected as notifications
        setNotifs(all.filter((n: any) => n.status === "accepted" || n.status === "approved" || n.status === "rejected"));
      }
    });
    return () => unsub();
  }, [email]);

  if (!email) return null;

  const isAdmin = email.toLowerCase().includes("admin");

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={() => {
          setOpen(!open);
          if (!open && notifs.length > 0) {
            navigate("/borrowed");
          }
        }}
        style={{ background: "yellow", padding: "8px", borderRadius: "50%", fontSize: "20px", border: "none", cursor: "pointer", position: "relative" }}
      >
        🔔
        {notifs.length > 0 && (
          <span style={{ position: "absolute", top: "-5px", right: "-5px", background: "red", color: "white", borderRadius: "50%", fontSize: "12px", padding: "2px 6px", fontWeight: "bold" }}>
            {notifs.length}
          </span>
        )}
      </button>

      {open && (
        <div style={{ position: "absolute", right: 0, top: "45px", width: "300px", background: "white", color: "black", borderRadius: "10px", boxShadow: "0 4px 20px rgba(0,0,0,0.3)", padding: "12px", zIndex: 100 }}>
          <b>{isAdmin ? "New Borrow Requests" : "Your Borrow Status"}</b>
          {notifs.length === 0 ? (
            <p style={{ fontSize: "13px" }}>No new notifications.</p>
          ) : (
            notifs.map((n: any) => (
              <div key={n.id} style={{ borderBottom: "1px solid #eee", padding: "8px 0", fontSize: "13px" }}>
                {isAdmin ? (
                  <>📚 <b>{n.userEmail}</b> requested to borrow <b>{n.bookTitle}</b> - Pending</>
                ) : (
                  <>📚 <b>{n.bookTitle}</b> - {n.status === "rejected" ? "❌ Rejected by Admin" : "✅ Approved by Admin"}</>
                )}
              </div>
            ))
          )}
          <button onClick={() => setOpen(false)} style={{ marginTop: "8px", width: "100%", padding: "6px", borderRadius: "6px", border: "none", cursor: "pointer" }}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}