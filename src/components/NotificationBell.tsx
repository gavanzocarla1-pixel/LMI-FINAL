import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  where
} from "firebase/firestore";
import { db } from "../firebase";

interface Props {
  email: string;
}

export default function NotificationBell({ email }: Props) {
  const [notifs, setNotifs] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  const isAdmin = email.toLowerCase().includes("admin");

  useEffect(() => {
    if (!email) return;

    const q = isAdmin
      ? query(
          collection(db, "reservations"),
          where("status", "==", "pending")
        )
      : query(
          collection(db, "reservations"),
          where("userEmail", "==", email)
        );

    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs.map((d) => ({
        id: d.id,
        ...d.data()
      }));

      if (isAdmin) {
        setNotifs(all);
      } else {
        setNotifs(
          all.filter((n: any) =>
            ["approved", "accepted", "rejected"].includes(
              (n.status || "").toLowerCase()
            )
          )
        );
      }
    });

    return () => unsub();
  }, [email, isAdmin]);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative flex items-center justify-center
        w-10 h-10 rounded-full bg-white/15
        hover:bg-white/25 transition"
        title="Notifications"
      >
        <span className="text-2xl">🔔</span>

        {notifs.length > 0 && (
          <span className="absolute -top-1 -right-1
          bg-red-600 text-white text-xs font-bold
          min-w-5 h-5 rounded-full flex items-center
          justify-center px-1">
            {notifs.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-72
        bg-white text-gray-800 rounded-lg shadow-xl
        p-4 z-[100]">
          <h3 className="font-bold text-base mb-3">
            {isAdmin
              ? "New Borrow Requests"
              : "Your Borrow Status"}
          </h3>

          {notifs.length === 0 ? (
            <p className="text-sm text-gray-500">
              No new notifications.
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto">
              {notifs.map((n: any) => (
                <div
                  key={n.id}
                  className="border-b py-3 text-sm"
                >
                  {isAdmin ? (
                    <>
                      📚 <b>{n.userEmail}</b> requested to
                      borrow <b>{n.bookTitle || n.title}</b>
                      {" "} - Pending
                    </>
                  ) : (
                    <>
                      📚 <b>{n.bookTitle || n.title}</b>
                      {" "} - {
                        n.status.toLowerCase() === "rejected"
                          ? "❌ Rejected by Admin"
                          : "✅ Approved by Admin"
                      }
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => setOpen(false)}
            className="w-full mt-3 bg-gray-200
            hover:bg-gray-300 rounded-md py-2 text-sm"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
