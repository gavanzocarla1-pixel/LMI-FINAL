import { useEffect, useState } from "react";
import { collection, onSnapshot, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import type { Book } from "../components/BookCard";
import BookCard from "../components/BookCard";
import SearchBar from "../components/SearchBar";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

// Tanggalin lahat ng special chars, spaces, para mahuli kahit iba author
const normalize = (s: any) => (s || "").toString().toLowerCase().replace(/[^a-z0-9]/g, "");

export default function Books() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setIsAdmin(user?.email === "admin@library.com");
    });
    return () => unsubAuth();
  }, []);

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
    const matchSearch =
      (b.title || "").toLowerCase().includes((search || "").toLowerCase()) ||
      (b.author || "").toLowerCase().includes((search || "").toLowerCase());
    let matchFilter = true;
    if (filter === "Available") matchFilter = b.status === "Available";
    if (filter === "Borrowed") matchFilter = b.status === "Borrowed" && !isOverdue(b);
    if (filter === "Overdue") matchFilter = isOverdue(b);
    if (filter === "All") matchFilter = true;
    return matchSearch && matchFilter;
  });

  // FIX 1: Title lang titingnan, kahit iba author / course, isa lang lalabas
  const uniqueFiltered = filtered.filter(
    (book: any, index: number, self: any[]) =>
      index === self.findIndex((b: any) => normalize(b.title) === normalize(book.title))
  );

  if (loading) return <div className="loading">Loading books...</div>;

  const seed70Books = async () => {
    if (seeding) return;
    setSeeding(true);
    const sampleBooks: any[] = [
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
      { title: "System Analysis and Design", author: "Kendall & Kendall", category: "Information Systems", course: "BSIS", status: "Available" },
      { title: "Database Management Systems", author: "Elmasri & Navathe", category: "Database", course: "BSIS", status: "Available" },
      { title: "Management Information Systems", author: "Laudon & Laudon", category: "Information Systems", course: "BSIS", status: "Available" },
      { title: "Business Analytics", author: "James Evans", category: "Business Analytics", course: "BSIS", status: "Available" },
      { title: "IT Project Management", author: "Kathy Schwalbe", category: "Information Systems", course: "BSIS", status: "Available" },
      { title: "Electrical Installation and Maintenance", author: "Fajardo", category: "Electrical", course: "BTVTED", status: "Available" },
      { title: "Basic Electronics", author: "Grob", category: "Electronics", course: "BTVTED", status: "Available" },
      { title: "Computer Hardware Servicing", author: "DepEd", category: "Computer Hardware", course: "BTVTED", status: "Available" },
      { title: "Teaching Strategies for TVET", author: "Lucas", category: "Teaching", course: "BTVTED", status: "Available" },
      { title: "Automotive Technology", author: "Halderman", category: "Technical Vocational", course: "BTVTED", status: "Available" },
      { title: "Introduction to Public Administration", author: "Corson", category: "Public Administration", course: "PUBLIC AD", status: "Available" },
      { title: "Philippine Governance", author: "De Leon", category: "Governance", course: "PUBLIC AD", status: "Available" },
      { title: "Public Policy Analysis", author: "Dye", category: "Public Policy", course: "PUBLIC AD", status: "Available" },
      { title: "Philippine Constitution", author: "De Leon", category: "Political Science", course: "PUBLIC AD", status: "Available" },
      { title: "Local Government Code", author: "Aquino", category: "Governance", course: "PUBLIC AD", status: "Available" },
      { title: "Entrepreneurship: Starting a Business", author: "Barringer", category: "Entrepreneurship", course: "ENTREP", status: "Available" },
      { title: "Business Plan Development", author: "Abrams", category: "Business Management", course: "ENTREP", status: "Available" },
      { title: "Principles of Marketing", author: "Kotler", category: "Marketing", course: "ENTREP", status: "Available" },
      { title: "Small Business Management", author: "Longenecker", category: "Business Management", course: "ENTREP", status: "Available" },
      { title: "Financial Management for Entrepreneurs", author: "Gitman", category: "Finance", course: "ENTREP", status: "Available" },
      { title: "Financial Accounting", author: "Valix", category: "Accounting", course: "ACCOUNTANCY", status: "Available" },
      { title: "Auditing Theory", author: "Salosagcol", category: "Auditing", course: "ACCOUNTANCY", status: "Available" },
      { title: "Income Taxation", author: "Banggawan", category: "Taxation", course: "ACCOUNTANCY", status: "Available" },
      { title: "Managerial Accounting", author: "Cabrera", category: "Finance", course: "ACCOUNTANCY", status: "Available" },
      { title: "Business Law and Taxation", author: "De Leon", category: "Business Law", course: "ACCOUNTANCY", status: "Available" },
      { title: "Capstone Project Guide for IT Students", author: "Juan Dela Cruz", category: "Capstone", course: "BSIT", status: "Available" },
      { title: "IT Capstone Design and Implementation", author: "Maria Santos", category: "Capstone", course: "BSIT", status: "Available" },
      { title: "System Development Capstone Handbook", author: "Jose Reyes", category: "Capstone", course: "BSIT", status: "Available" },
      { title: "Practical Capstone Projects in Information Technology", author: "Ana Garcia", category: "Capstone", course: "BSIT", status: "Available" },
      { title: "Research Methods for IT Capstone", author: "Pedro Lim", category: "Capstone", course: "BSIT", status: "Available" },
      { title: "Introduction to Python Programming", author: "Mark Lutz", category: "Programming", course: "BSCS", status: "Available" },
      { title: "Java Programming for Beginners", author: "Herbert Schildt", category: "Programming", course: "BSCS", status: "Available" },
      { title: "C++ Programming Fundamentals", author: "Bjarne Stroustrup", category: "Programming", course: "BSCS", status: "Available" },
      { title: "Web Development with JavaScript", author: "David Flanagan", category: "Programming", course: "BSCS", status: "Available" },
      { title: "Object-Oriented Programming in Practice", author: "Robert Martin", category: "Programming", course: "BSCS", status: "Available" },
      { title: "Introduction to Algorithms", author: "Thomas Cormen", category: "Algorithms", course: "BSCS", status: "Available" },
      { title: "Algorithm Design and Analysis", author: "Jon Kleinberg", category: "Algorithms", course: "BSCS", status: "Available" },
      { title: "Data Structures and Algorithms in Python", author: "Michael Goodrich", category: "Algorithms", course: "BSCS", status: "Available" },
      { title: "Problem Solving with Algorithms", author: "Bradley Miller", category: "Algorithms", course: "BSCS", status: "Available" },
      { title: "Competitive Programming Algorithms", author: "Steven Halim", category: "Algorithms", course: "BSCS", status: "Available" },
      { title: "Data Structures Made Easy", author: "Narasimha Karumanchi", category: "Data Structures", course: "BSCS", status: "Available" },
      { title: "Mastering Data Structures in C", author: "Seymour Lipschutz", category: "Data Structures", course: "BSCS", status: "Available" },
      { title: "Trees, Graphs and Hash Tables Explained", author: "Robert Lafore", category: "Data Structures", course: "BSCS", status: "Available" },
      { title: "Practical Data Structures for Computer Science", author: "Ellis Horowitz", category: "Data Structures", course: "BSCS", status: "Available" },
      { title: "Advanced Data Structures and Applications", author: "Peter Brass", category: "Data Structures", course: "BSCS", status: "Available" },
      { title: "Introduction to Artificial Intelligence", author: "Stuart Russell", category: "Artificial Intelligence", course: "BSCS", status: "Available" },
      { title: "Machine Learning Basics", author: "Andrew Ng", category: "Artificial Intelligence", course: "BSCS", status: "Available" },
      { title: "Deep Learning for Beginners", author: "Ian Goodfellow", category: "Artificial Intelligence", course: "BSCS", status: "Available" },
      { title: "AI and Neural Networks Explained", author: "Michael Nielsen", category: "Artificial Intelligence", course: "BSCS", status: "Available" },
      { title: "Natural Language Processing in Practice", author: "Daniel Jurafsky", category: "Artificial Intelligence", course: "BSCS", status: "Available" },
      { title: "Programming for Information Systems", author: "John Smith", category: "Programming", course: "BSIS", status: "Available" },
      { title: "Database Programming with SQL", author: "Carlos Coronel", category: "Programming", course: "BSIS", status: "Available" },
      { title: "Business Application Programming", author: "James Brown", category: "Programming", course: "BSIS", status: "Available" },
      { title: "Introduction to Programming for BSIS", author: "Lisa White", category: "Programming", course: "BSIS", status: "Available" },
      { title: "Web Programming for Information Systems", author: "Kevin Lee", category: "Programming", course: "BSIS", status: "Available" },
      { title: "SQL Programming for Beginners", author: "John Smith", category: "Database", course: "BSIS", status: "Available" },
      { title: "Database Design and Implementation", author: "Carlos Coronel", category: "Database", course: "BSIS", status: "Available" },
    ];
    // FIX 2: Title lang check, para hindi na dumoble kahit iba author/course
    const existingTitles = new Set(books.map((b: any) => normalize(b.title)));
    const seenInBatch = new Set<string>();
    for (const b of sampleBooks) {
      const key = normalize(b.title);
      if (existingTitles.has(key) || seenInBatch.has(key)) continue;
      seenInBatch.add(key);
      await addDoc(collection(db, "books"), { ...b, createdAt: new Date() });
    }
    setSeeding(false);
    alert("Books added successfully!");
  };

  return (
    <div className="container">
      <h2 className="page-title">All Books</h2>
      <p className="page-subtitle">{uniqueFiltered.length} book(s) found</p>

      {/* FIX 3: Hindi na naka-nested, magkahiwalay na button */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
        {books.length < 150 && (
          <button
            onClick={seed70Books}
            disabled={seeding}
            style={{ padding: "10px 16px", background: "#2b5cff", color: "white", border: "none", borderRadius: "8px" }}
          >
            {seeding ? "Adding..." : "Seed Books"}
          </button>
        )}
        {isAdmin && (
          <button
            onClick={() => navigate("/add")}
            style={{ padding: "10px 16px", background: "#16a34a", color: "white", border: "none", borderRadius: "8px" }}
          >
            ➕ Add Book
          </button>
        )}
      </div>

      <SearchBar search={search} onSearchChange={setSearch} filter={filter} onFilterChange={setFilter} />

      {uniqueFiltered.length === 0 ? (
        <div className="empty">No books found. Try another search.</div>
      ) : (
        <div
          className="books-grid"
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "16px", alignItems: "stretch" }}
        >
          {uniqueFiltered.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              isAdmin={isAdmin}
              onEdit={(b) => navigate(`/add?id=${b.id}`)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}