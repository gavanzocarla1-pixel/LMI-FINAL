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
<div className="book-card" style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 168, position: "relative", padding: 20, paddingBottom: 42, textAlign: "center", backgroundColor: "#f8f9fa", border: "1px solid #e5e7eb", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", overflow: "hidden" }}>
      <h3 style={{ fontSize: 15, lineHeight: 1.25, margin: 0, padding: 0, fontWeight: 700, textAlign: "center" }}>{book.title}</h3>
  <p style={{ fontSize: 12, margin: "4px 0 0 0", padding: 0, color: "#161616", textAlign: "center" }}>{book.author}</p>
  <p style={{ fontSize: 12, margin: "2px 0 0 0", padding: 0, color: "#161616", textAlign: "center" }}>
    {book.category}
    {book.course ? ` - ${book.course}` : ""}
  </p>
  <div style={{ position: "absolute", bottom: 10, left: 14, margin: 0, padding: 0 }}>
    <span className={badgeClass} style={{ margin: 0, padding: "3px 10px" }}>{book.status}</span>
  </div>

  {isAdmin && (
    <div style={{ display: "flex", gap: "6px", marginTop: "10px" }}>
      <button onClick={() => onEdit?.(book)}>Edit</button>
      <button onClick={() => onDelete?.(book.id)}>Delete</button>
    </div>
  )}
</div>
  );
}