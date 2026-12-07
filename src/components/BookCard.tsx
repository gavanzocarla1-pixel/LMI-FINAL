export interface Book {
  id: string;
  title: string;
  author: string;
  category?: string;
  course?: string;
  status: string;
  dueDate?: string;
  [key: string]: any;
}

export default function BookCard({ book, isAdmin, onEdit, onDelete }: any) {
  const rawStatus = (book.status || "Available").toString().trim();
  const status =
    rawStatus.toLowerCase() === "borrowed"
      ? "Borrowed"
      : rawStatus.toLowerCase() === "overdue"
      ? "Overdue"
      : "Available";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 210, padding: 20, textAlign: "left", backgroundColor: "#f8f9fa", border: "1px solid #e5e7eb", borderRadius: 12, position: "relative" }}>
      <h3 style={{ fontSize: 18, lineHeight: 1.3, margin: "10px 0 0 0", padding: 0, fontWeight: 700, textAlign: "left" }}>{book.title}</h3>
      <p style={{ fontSize: 14, margin: "12px 0 0 0", padding: 0, color: "#555", textAlign: "left" }}>{book.author}</p>
      <p style={{ fontSize: 14, margin: "6px 0 0 0", padding: 0, color: "#555", textAlign: "left" }}>{book.category} - {book.course}</p>

      <div style={{ marginTop: 40, textAlign: "left" }}>
        <div style={{ display: "inline-block", backgroundColor: "#ffffff", color: status === "Available" ? "#15803d" : status === "Borrowed" ? "#92400e" : "#b91c1c", border: status === "Available" ? "2px solid #22c55e" : status === "Borrowed" ? "2px solid #f59e0b" : "2px solid #ef4444", padding: "8px 16px", borderRadius: 20, fontSize: 14, fontWeight: 800, minWidth: 110, textAlign: "center" }}>{status}</div>
      </div>

      {isAdmin && (
        <div style={{ position: "absolute", top: 8, right: 8, display: "flex", gap: 6 }}>
          <button onClick={() => onEdit(book)} style={{ fontSize: 11 }}>Edit</button>
          {onDelete && (
            <button onClick={() => onDelete(book.id)} style={{ fontSize: 11 }}>Delete</button>
          )}
        </div>
      )}
    </div>
  );
}