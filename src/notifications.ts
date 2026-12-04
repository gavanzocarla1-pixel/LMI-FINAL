import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export async function notifyAdminOnBorrow(userName: string, bookTitle: string) {
  await addDoc(collection(db, "notifications"), {
    to: "admin",
    toEmail: "admin@lmi.edu",
    message: userName + ' requested to borrow "' + bookTitle + '".',
    type: "borrow_request",
    read: false,
    createdAt: serverTimestamp(),
  });
}

export async function notifyUserOnApprove(userEmail: string, bookTitle: string) {
  await addDoc(collection(db, "notifications"), {
    to: userEmail,
    toEmail: userEmail,
    message: 'Your reservation for "' + bookTitle + '" has been approved.',
    type: "approved",
    read: false,
    createdAt: serverTimestamp(),
  });
}

export async function notifyUserOnReject(userEmail: string, bookTitle: string) {
  await addDoc(collection(db, "notifications"), {
    to: userEmail,
    toEmail: userEmail,
    message: 'Your reservation for "' + bookTitle + '" has been rejected.',
    type: "rejected",
    read: false,
    createdAt: serverTimestamp(),
  });
}