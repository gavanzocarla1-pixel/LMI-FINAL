import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp
} from "firebase/firestore";

import { db } from "./firebase";

// Notify all admin accounts
export const notifyAdmins = async (
  userName: string,
  bookTitle: string,
  reservationId: string
) => {
  const adminQuery = query(
    collection(db, "users"),
    where("role", "==", "admin")
  );

  const adminSnapshot = await getDocs(adminQuery);

  await Promise.all(
    adminSnapshot.docs.map((admin) =>
      addDoc(collection(db, "notifications"), {
        recipientUid: admin.id,
        title: "New Book Reservation",
        message: ${userName} requested to borrow "${bookTitle}".,
        type: "borrow_request",
        reservationId,
        read: false,
        createdAt: serverTimestamp()
      })
    )
  );
};

// Notify user after admin decision
export const notifyUser = async (
  userId: string,
  bookTitle: string,
  status: "approved" | "rejected",
  reservationId: string,
  reason?: string
) => {
  await addDoc(collection(db, "notifications"), {
    recipientUid: userId,
    title:
      status === "approved"
        ? "Reservation Approved"
        : "Reservation Rejected",

    message:
      status === "approved"
        ? Your reservation for "${bookTitle}" has been approved.
        : Your reservation for "${bookTitle}" has been rejected.${reason ?  Reason: ${reason}` : ""}`,

    type: status,
    reservationId,
    read: false,
    createdAt: serverTimestamp()
  });
};
