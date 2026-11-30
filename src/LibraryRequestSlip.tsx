import { useState } from "react";

type Book = {
  id: number;
  title: string;
  author: string;
  category: string;
  available: boolean;
};

export default function LibraryRequestSlip({ books, onSubmitRequest }: { books: Book[], onSubmitRequest: (data: any) => void }) {
  const [fullName, setFullName] = useState("");
  const [year, setYear] = useState("");
  const [course, setCourse] = useState("");
  const [category, setCategory] = useState("");
  const [selectedBookId, setSelectedBookId] = useState("");
  const [borrowDate, setBorrowDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [submitted, setSubmitted] = useState(false);

const selectedBook = books.find((b) => String(b.id) === selectedBookId);
const filteredBooks = books.filter((b) => !category || b.category === category);
const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !year || !course || !category || !selectedBookId || !borrowDate || !returnDate) {
      alert("Please fill up all fields!");
      return;
    }
      onSubmitRequest({ fullName, year, course, category, bookTitle: selectedBook?.title || "", author: selectedBook?.author || "", borrowDate, returnDate });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ maxWidth: "500px", margin: "0 auto", textAlign: "center" }}>
        <h2>✅ Request Submitted!</h2>
        <p>Thank you, <b>{fullName}</b>!</p>
        <p>{year} - {course}</p>
        <p>Your request for:</p>
        <h3>📖 {selectedBook?.title} by {selectedBook?.author}</h3>
        <p>Category: {category}</p>
        <p>Borrow: {borrowDate} | Return: {returnDate}</p>
        <p>Please wait for Admin approval.</p>
        <button onClick={() => { setSubmitted(false); setCategory(""); setSelectedBookId(""); }}>📋 Make Another Request</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "500px", margin: "0 auto" }}>
      <h2>📋 Library Request Slip</h2>
      <p>Fill up this form if you want to borrow a book from the library</p>

      <form onSubmit={handleSubmit}>
        <label>Full Name:</label><br />
        <input
          style={{ width: "100%", padding: "8px" }}
          placeholder="Enter your full name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        /><br /><br />

        <label>Year:</label><br />
        <select
          style={{ width: "100%", padding: "8px" }}
          value={year}
          onChange={(e) => setYear(e.target.value)}
        >
          <option value="">-- Select Year --</option>
          <option value="1st Year">1st Year</option>
          <option value="2nd Year">2nd Year</option>
          <option value="3rd Year">3rd Year</option>
          <option value="4th Year">4th Year</option>
        </select><br /><br />

        <label>Course:</label><br />
        <select
          style={{ width: "100%", padding: "8px" }}
          value={course}
          onChange={(e) => setCourse(e.target.value)}
        >
          <option value="">-- Select Course --</option>

          <optgroup label="CICT - College of ICT">
            <option value="BSIT">BSIT - Information Technology</option>
            <option value="BSCS">BSCS - Computer Science</option>
            <option value="BSIS">BSIS - Information Systems</option>
            <option value="BSCPE">BSCPE - Computer Engineering</option>
            <option value="ACT">ACT - Associate in Computer Technology</option>
          </optgroup>

          <optgroup label="JPIA - Accountancy">
            <option value="BSA">BSA - Accountancy</option>
            <option value="BSAIS">BSAIS - Accounting Information System</option>
            <option value="BSMA">BSMA - Management Accounting</option>
          </optgroup>

          <optgroup label="Entrepreneurship">
            <option value="BS Entrep">BS Entrep - Entrepreneurship</option>
            <option value="BSBA-MM">BSBA - Marketing Management</option>
            <option value="BSBA-FM">BSBA - Financial Management</option>
            <option value="BSBA-HRM">BSBA - Human Resource Management</option>
          </optgroup>

        </select><br /><br />

        <label>Select Category:</label><br />
        <select
          style={{ width: "100%", padding: "8px" }}
          value={category}
          onChange={(e) => { setCategory(e.target.value); setSelectedBookId(""); }}
        >
          <option value="">-- Select Category --</option>
          <option value="Programming">Programming</option>
          <option value="Web Development">Web Development</option>
          <option value="Database">Database</option>
          <option value="Networking">Networking</option>
          <option value="Computer Science">Computer Science</option>
        </select><br /><br />

        <label>Select Book:</label><br />
        <select
          style={{ width: "100%", padding: "8px" }}
          value={selectedBookId}
          onChange={(e) => setSelectedBookId(e.target.value)}
          disabled={!category}
        >
          
          <label>Select Book:</label>
<br />
<select
  style={{ width: "100%", padding: "8px" }}
  value={selectedBookId}
  onChange={(e) => setSelectedBookId(e.target.value)}
  disabled={!category}
>
  
</select>
  
  <option value="">
    {category ? "-- Select Book --" : "-- Select a category first --"}
  </option>

  {filteredBooks.map((b) => {
    const rawStatus = String((b as { status?: string }).status ?? "")
      .toLowerCase()
      .trim();
    const availField = (b as { available?: boolean | number }).available;

    const isUnavailable =
      rawStatus === "borrowed" ||
      rawStatus === "overdue" ||
      rawStatus === "unavailable" ||
      rawStatus === "not available";

    const isAvailable =
      !isUnavailable &&
      (typeof availField === "number"
        ? availField > 0
        : typeof availField === "boolean"
          ? availField
          : rawStatus === "available" || rawStatus === "");

    const statusText = !isAvailable
      ? rawStatus === "overdue"
        ? "Overdue (Not Available)"
        : rawStatus === "borrowed"
          ? "Borrowed (Not Available)"
          : "Not Available"
      : typeof availField === "number"
        ? "Available (" + availField + ")"
        : "Available";

    return (
      <option key={b.id} value={String(b.id)} disabled={!isAvailable}>
        {b.title} by {b.author} - {statusText}
      </option>
    );
  })}
</select>

        <label>Date to Borrow:</label><br />
        <input
          style={{ width: "100%", padding: "8px" }}
          type="date"
          value={borrowDate}
          onChange={(e) => setBorrowDate(e.target.value)}
        /><br /><br />

        <label>Return Date:</label><br />
        <input
          style={{ width: "100%", padding: "8px" }}
          type="date"
          value={returnDate}
          onChange={(e) => setReturnDate(e.target.value)}
        /><br /><br />

        <button type="submit" style={{ width: "100%", padding: "10px" }}>
          📩 Submit Request
        </button>
      </form>
    </div>
  );
}