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
<div className="book-card" style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 185, position: "relative", padding: 12, paddingBottom: 42 }}>
              <h3>{book.title}</h3>
        <p>{book.author}</p>
        <p>
          {book.category}
          {book.course ? ` - ${book.course}` : ""}
        </p>
        <div style={{ position: "absolute", bottom: 16, left: 16 }}>
  <span className={badgeClass}>{book.status}</span>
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