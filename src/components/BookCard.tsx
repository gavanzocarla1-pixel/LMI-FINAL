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
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 210, padding: 20, textAlign: "left", backgroundColor: "#f8f9fa", border: "1px solid #e5e7eb", borderRadius: 12 }}>
      <h3 style={{ fontSize: 18, lineHeight: 1.3, margin: "10px 0 0 0", padding: 0, fontWeight: 700, textAlign: "left" }}>{book.title}</h3>
      <p style={{ fontSize: 14, margin: "12px 0 0 0", padding: 0, color: "#555", textAlign: "left" }}>{book.author}</p>
      <p style={{ fontSize: 14, margin: "6px 0 0 0", padding: 0, color: "#555", textAlign: "left" }}>{book.category} - {book.course}</p>

      <div style={{ marginTop: 40, textAlign: "left" }}>
        <div style={{ display: "inline-block", backgroundColor: status === "Available" ? "#2ecc8a" : status === "Borrowed" ? "#f5a623" : "#e74c3c", color: "#ffffff", padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 600, lineHeight: 1.2, minWidth: 80, textAlign: "center" }}>{status}</div>
      </div>
    </div>
  );
}