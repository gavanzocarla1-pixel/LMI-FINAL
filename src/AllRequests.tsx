export default function AllRequests({ requests }: { requests: any[] }) {
  if (requests.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "20px" }}>
        <h2>📩 All Requests</h2>
        <p>No book requests yet.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h2>📩 All Requests - {requests.length} Request(s)</h2>

      {requests.map((r: any, index: number) => (
        <div
          key={index}
          style={{
            border: "1px solid #ccc",
            padding: "15px",
            marginBottom: "10px",
            borderRadius: "8px",
            background: "#fff",
          }}
        >
          <h3>📖 {r.bookTitle} by {r.author}</h3>
          <p><b>Full Name:</b> {r.fullName}</p>
          <p><b>Year & Course:</b> {r.year} - {r.course}</p>
          <p><b>Category:</b> {r.category}</p>
          <p><b>Borrow Date:</b> {r.borrowDate}</p>
          <p><b>Return Date:</b> {r.returnDate}</p>
          <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
            <button style={{ background: "green", color: "white", padding: "8px 15px", border: "none", borderRadius: "5px", cursor: "pointer" }}>
              ✅ Approve
            </button>
            <button style={{ background: "red", color: "white", padding: "8px 15px", border: "none", borderRadius: "5px", cursor: "pointer" }}>
              ❌ Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}