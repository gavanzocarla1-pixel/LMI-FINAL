import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase";

export default function NotificationBell() {
  const [notifs, setNotifs] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const user = auth.currentUser;

  // Alamin kung Admin ba yung naka-login o User lang
  useEffect(() => {
    const checkRole = async () => {
      if (!user?.uid) return;
      const snap = await getDoc(doc(db, "users", user.uid));
      if (snap.exists() && snap.data().role === "admin") {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    };
    checkRole();
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.email) return;
    // Kung Admin, kunin yung to == "admin". Kung User, kunin yung to == email nya
    const q = query(
      collection(db, "notifications"),
      where("to", "==", isAdmin ? "admin" : user.email),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setNotifs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [user?.email, isAdmin]);

  const unread = notifs.filter((n) => !n.isRead).length;

  return (
    <div style={{ position: "relative" }}>
      <button onClick={() => setOpen(!open)} style={{ background: "none", border: "none", fontSize: "22px", cursor: "pointer", color: "white", position: "relative" }}>
        🔔
        {unread > 0 && (
          <span style={{ position: "absolute", top: "-6px", right: "-8px", background: "#ffcc00", color: "black", fontSize: "11px", fontWeight: "bold", borderRadius: "50%", width: "18px", height: "18px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {unread}
          </span>
        )}
      </button>
      

      {open && (
        <div style={{ position: "absolute", right: 0, top: "35px", width: "320px", background: "white", color: "black", borderRadius: "10px", boxShadow: "0 4px 20px rgba(0,0,0,0.2)", zIndex: 999, maxHeight: "400px", overflowY: "auto" }}>
          <div style={{ padding: "12px", fontWeight: "bold", borderBottom: "1px solid #eee" }}>Notifications</div>
          {notifs.length === 0 ? (
            <div style={{ padding: "14px" }}>No notifications yet.</div>
          ) : (
            notifs.map((n) => (
              <div key={n.id} onClick={() => updateDoc(doc(db, "notifications", n.id), { isRead: true })} style={{ padding: "12px", borderBottom: "1px solid #f0f0f0", background: n.isRead ? "white" : "#fff7e6", cursor: "pointer" }}>
                <div style={{ fontWeight: "bold", fontSize: "13px" }}>{n.title}</div>
                <div style={{ fontSize: "13px" }}>{n.message}</div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}