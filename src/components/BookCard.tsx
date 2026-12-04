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
  const badgeClass =
    book.status === "Available" ? "badge badge-available" : book.status === "Borrowed" ? "badge badge-borrowed" : "badge";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 168, position: "relative", padding: 20, paddingBottom: 42, textAlign: "left", backgroundColor: "#f8f9fa", border: "1px solid #e5e7eb", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", overflow: "hidden" }}>
      <h3 style={{ fontSize: 15, lineHeight: 1.25, margin: "10px 0 0 0", padding: 0, fontWeight: 700, textAlign: "left" }}>{book.title}</h3>
      <p style={{ fontSize: 12, margin: "4px 0 0 0", padding: 0, color: "#555", textAlign: "left" }}>{book.author}</p>
      <p style={{ fontSize: 12, margin: "2px 0 0 0", padding: 0, color: "#555", textAlign: "left" }}>{book.category} - {book.course}</p>

      <div style={{ position: "absolute", bottom: 10, left: 20, margin: 0, padding: 0 }}>
  <span style={{ backgroundColor: status === "Available" ? "#2ecc8a" : status === "Borrowed" ? "#f5a623" : "#e74c3c", color: "white", padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{status}</span>
</div>

      {isAdmin && (
        <button onClick={() => onEdit(book)} style={{ position: "absolute", top: 8, right: 8, fontSize: 11 }}>
          Edit
        </button>
      )}
    </div>
  );
}