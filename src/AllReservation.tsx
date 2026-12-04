import { useEffect, useState } from "react";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";

type Reservation = {
  id?: string
  bookTitle?: string;
  title?: string;
  author?: string;
  category?: string;
  reserveDate?: string;
  date?: string;
  status?: string;
  user?: string;
  studentName?: string;
  userEmail?: string;
  email?: string;
};

export default function AllReservations() {
  const [list, setList] = useState<Reservation[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "reservations"), (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Reservation));
      setList(data);
    });
    return () => unsub();
  }, []);

    const handleAccept = async (id: string) => {
    await updateDoc(doc(db, "reservations", id), { status: "Approved" });
  };

  const handleReject = async (id: string) => {
    await updateDoc(doc(db, "reservations", id), { status: "Rejected" });
  };
  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h2>All Reservations</h2>
      <p>Total Reservations: {list.length}</p>

      {list.length === 0 ? (
        <div style={{ background: "#fef3c7", padding: "15px", borderRadius: "8px" }}>
          No reservations yet. Try reserving a book from Book Reservation page.
        </div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#851919", color: "white" }}>
              <th style={{ padding: "10px", textAlign: "left" }}>Book</th>
              <th style={{ padding: "10px", textAlign: "left" }}>User</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Author</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Category</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Reservation Date</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Status</th>
              <th style={{ padding: "10px", textAlign: "left" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {[...list].sort((a: any, b: any) => { const aPending = (a.status || "Pending").toLowerCase() === "pending" ? 0 : 1; const bPending = (b.status || "Pending").toLowerCase() === "pending" ? 0 : 1; if (aPending !== bPending) return aPending - bPending; return (b.reserveDate || b.date || "").localeCompare(a.reserveDate || a.date || ""); }).map((r: any, i: number) => (
              <tr key={i} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={{ padding: "10px" }}>{r.bookTitle || r.title || "-"}</td>
                <td style={{ padding: "10px" }}>{r.user || r.studentName || (r as any).userEmail || (r as any).email || "-"}</td>
                <td style={{ padding: "10px" }}>{r.author || "-"}</td>
                <td style={{ padding: "10px" }}>{r.category || "-"}</td>
                <td style={{ padding: "10px" }}>{r.reserveDate || r.date || "-"}</td>
                <td style={{ padding: "10px" }}>
                  <span style={{ background: "#e0f2fe", padding: "4px 8px", borderRadius: "6px" }}>
                    {r.status || "Pending"}
                  </span>
                </td>
                <td style={{ padding: "10px" }}>
  {(r.status || "Pending").toLowerCase() === "pending" ? (
    <>
      <button onClick={() => handleAccept(r.id!)} style={{ background: "green", color: "white", padding: "5px 10px", border: "none", borderRadius: "5px", marginRight: "5px", cursor: "pointer" }}>Accept</button>
      <button onClick={() => handleReject(r.id!)} style={{ background: "red", color: "white", padding: "5px 10px", border: "none", borderRadius: "5px", cursor: "pointer" }}>Reject</button>
    </>
  ) : (
    r.status
  )}
</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}