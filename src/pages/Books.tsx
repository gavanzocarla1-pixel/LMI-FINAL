import { useEffect, useState } from "react";
import { collection, onSnapshot, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import type { Book } from "../components/BookCard";
import BookCard from "../components/BookCard";
import SearchBar from "../components/SearchBar";
import { useNavigate } from "react-router-dom";

export default function Books() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const askAdmin = () => {
  const email = prompt("Enter Admin Email:");
  const pass = prompt("Enter Admin Password:");
  if (email === "admin@library.com" && pass === "admin123") {
    setIsAdmin(true);
    alert("Welcome Admin!");
  } else {
    alert("Wrong email or password!");
  }
};
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "books"), (snap) => {
      setBooks(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Book)));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleDelete = async (id: string) => {
    await deleteDoc(doc(db, "books", id));
  };

  const isOverdue = (b: any) => {
  if (b.status !== "Borrowed" || !b.dueDate) return false;
  return new Date(b.dueDate) < new Date();
};

  const filtered = books.filter((b) => {
  const matchSearch = b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase());
  let matchFilter = true;
  if (filter === "Available") matchFilter = b.status === "Available";
  if (filter === "Borrowed") matchFilter = b.status === "Borrowed" && !isOverdue(b);
  if (filter === "Overdue") matchFilter = isOverdue(b);
  if (filter === "All") matchFilter = true;
  return matchSearch && matchFilter;
});

  if (loading) return <div className="loading">Loading books...</div>;

  const seed70Books = async () => {
  const sampleBooks = [
    { title: "Python Crash Course", author: "Eric Matthes", category: "Programming", status: "Available" },
    { title: "Introduction to Programming", author: "John Zelle", category: "Programming", status: "Available" },
    { title: "Learn Python the Hard Way", author: "Zed Shaw", category: "Programming", status: "Available" },
    { title: "Java for Beginners", author: "Herbert Schildt", category: "Programming", status: "Available" },
    { title: "C Programming Language", author: "Brian Kernighan", category: "Programming", status: "Available" },
    { title: "C++ Primer", author: "Stanley Lippman", category: "Programming", status: "Available" },
    { title: "Clean Code", author: "Robert Martin", category: "Programming", status: "Available" },
    { title: "Programming Logic", author: "Joyce Farrell", category: "Programming", status: "Available" },
    { title: "Head First Java", author: "Kathy Sierra", category: "Programming", status: "Available" },
    { title: "Automate the Boring Stuff", author: "Al Sweigart", category: "Programming", status: "Available" },
    { title: "HTML & CSS Design", author: "Jon Duckett", category: "Web Development", status: "Available" },
    { title: "JavaScript & jQuery", author: "Jon Duckett", category: "Web Development", status: "Available" },
    { title: "Learning Web Design", author: "Jennifer Robbins", category: "Web Development", status: "Available" },
    { title: "Eloquent JavaScript", author: "Marijn Haverbeke", category: "Web Development", status: "Available" },
    { title: "HTML5 & CSS3", author: "Brian Hogan", category: "Web Development", status: "Available" },
    { title: "Responsive Web Design", author: "Ethan Marcotte", category: "Web Development", status: "Available" },
    { title: "Web Development with Node", author: "Ethan Brown", category: "Web Development", status: "Available" },
    { title: "React Up & Running", author: "Stoyan Stefanov", category: "Web Development", status: "Available" },
    { title: "PHP & MySQL", author: "Luke Welling", category: "Web Development", status: "Available" },
    { title: "Bootstrap Basics", author: "Jake Spurlock", category: "Web Development", status: "Available" },
    { title: "Database System Concepts", author: "Silberschatz", category: "Database", status: "Available" },
    { title: "Learning SQL", author: "Alan Beaulieu", category: "Database", status: "Available" },
    { title: "MySQL Crash Course", author: "Ben Forta", category: "Database", status: "Available" },
    { title: "Database Design for Mere Mortals", author: "Michael Hernandez", category: "Database", status: "Available" },
    { title: "Fundamentals of Database Systems", author: "Ramez Elmasri", category: "Database", status: "Available" },
    { title: "SQL in 10 Minutes", author: "Ben Forta", category: "Database", status: "Available" },
    { title: "PostgreSQL Up & Running", author: "Regina Obe", category: "Database", status: "Available" },
    { title: "MongoDB Basics", author: "Shannon Bradshaw", category: "Database", status: "Available" },
    { title: "Oracle Database 12c", author: "Bob Bryla", category: "Database", status: "Available" },
    { title: "Data Modeling Essentials", author: "Graeme Simsion", category: "Database", status: "Available" },
    { title: "Computer Networking", author: "James Kurose", category: "Networking", status: "Available" },
    { title: "Network Basics", author: "Cisco Press", category: "Networking", status: "Available" },
    { title: "CCNA Routing & Switching", author: "Wendell Odom", category: "Networking", status: "Available" },
    { title: "TCP/IP Illustrated", author: "Kevin Fall", category: "Networking", status: "Available" },
    { title: "Network Security Essentials", author: "William Stallings", category: "Networking", status: "Available" },
    { title: "Introduction to Networks", author: "Cisco Academy", category: "Networking", status: "Available" },
    { title: "Wireless Networking", author: "Matthew Gast", category: "Networking", status: "Available" },
    { title: "Network+ Study Guide", author: "Todd Lammle", category: "Networking", status: "Available" },
    { title: "Computer Networks", author: "Andrew Tanenbaum", category: "Networking", status: "Available" },
    { title: "Internetworking with TCP/IP", author: "Douglas Comer", category: "Networking", status: "Available" },
    { title: "Introduction to Computer Science", author: "Brookshear", category: "Computer Science", status: "Available" },
    { title: "Computer Organization", author: "Carl Hamacher", category: "Computer Science", status: "Available" },
    { title: "Data Structures & Algorithms", author: "Michael Goodrich", category: "Computer Science", status: "Available" },
    { title: "Operating System Concepts", author: "Silberschatz", category: "Computer Science", status: "Available" },
    { title: "Discrete Mathematics", author: "Kenneth Rosen", category: "Computer Science", status: "Available" },
    { title: "Computer Architecture", author: "John Hennessy", category: "Computer Science", status: "Available" },
    { title: "Artificial Intelligence", author: "Stuart Russell", category: "Computer Science", status: "Available" },
    { title: "Theory of Computation", author: "Michael Sipser", category: "Computer Science", status: "Available" },
    { title: "Software Engineering", author: "Ian Sommerville", category: "Computer Science", status: "Available" },
    { title: "Human-Computer Interaction", author: "Alan Dix", category: "Computer Science", status: "Available" },
    { title: "Steve Jobs", author: "Walter Isaacson", category: "Biography", status: "Available" },
    { title: "Elon Musk", author: "Ashlee Vance", category: "Biography", status: "Available" },
    { title: "Long Walk to Freedom", author: "Nelson Mandela", category: "Biography", status: "Available" },
    { title: "Jose Rizal: A Life", author: "Zaide", category: "Biography", status: "Available" },
    { title: "The Diary of Anne Frank", author: "Anne Frank", category: "Biography", status: "Available" },
    { title: "Becoming", author: "Michelle Obama", category: "Biography", status: "Available" },
    { title: "Einstein: His Life", author: "Walter Isaacson", category: "Biography", status: "Available" },
    { title: "Bill Gates: A Biography", author: "Michael Becraft", category: "Biography", status: "Available" },
    { title: "I Am Malala", author: "Malala Yousafzai", category: "Biography", status: "Available" },
    { title: "Apolinario Mabini", author: "Teodoro Agoncillo", category: "Biography", status: "Available" },
    { title: "Philippine History", author: "Teodoro Agoncillo", category: "History", status: "Available" },
    { title: "History of the Filipino People", author: "Zaide", category: "History", status: "Available" },
    { title: "Noli Me Tangere", author: "Jose Rizal", category: "History", status: "Available" },
    { title: "El Filibusterismo", author: "Jose Rizal", category: "History", status: "Available" },
    { title: "World History", author: "William Duiker", category: "History", status: "Available" },
    { title: "A History of the Philippines", author: "Luis Francia", category: "History", status: "Available" },
    { title: "The Philippine Revolution", author: "Agoncillo", category: "History", status: "Available" },
    { title: "Ancient Civilizations", author: "Brian Fagan", category: "History", status: "Available" },
    { title: "World War II History", author: "Antony Beevor", category: "History", status: "Available" },
    { title: "History of Sorsogon", author: "Local Authors", category: "History", status: "Available" },
  ];
  for (const b of sampleBooks) {
    await addDoc(collection(db, "books"), { ...b, createdAt: new Date() });
  }
  alert("70 books na-add na!");
};
  return (
    <div className="container">
      <h2 className="page-title">All Books</h2>
      <p className="page-subtitle">{filtered.length} book(s) found</p>
      {books.length < 70 && (
  <button onClick={seed70Books} style={{ padding: "10px 16px", background: "#2b5cff", color: "white", border: "none", borderRadius: "8px", marginBottom: "12px" }}>
    {isAdmin && (
  <button>➕ Add Book</button>
)}

{!isAdmin && (
  <button onClick={askAdmin}>🔐 Login as Admin</button>
)}
  </button>
)}

      <SearchBar search={search} onSearchChange={setSearch} filter={filter} onFilterChange={setFilter} />

      {filtered.length === 0 ? (
        <div className="empty">No books found. Try another search.</div>
      ) : (
        <div className="books-grid">
          {filtered.map((book) => (
            <BookCard key={book.id} book={book} isAdmin={isAdmin} onEdit={(b) => navigate(`/add?id=${b.id}`)} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}