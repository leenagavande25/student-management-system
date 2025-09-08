const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" })); // to handle images in base64

// MySQL connection (XAMPP default: user=root, password="")
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",   // XAMPP default = no password
  database: "studentdb",  // ✅ your DB name
  port: 3307      // XAMPP default MySQL port
});

// Connect to MySQL
db.connect((err) => {
  if (err) {
    console.error("❌ MySQL connection failed:", err);
  } else {
    console.log("✅ MySQL connected!");
  }
});

// -------- API ROUTES --------

// Get all students
app.get("/students", (req, res) => {
  db.query("SELECT * FROM students", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Add student
app.post("/students", (req, res) => {
  const { name, email, course, profileImage } = req.body;
  const sql = "INSERT INTO students (name, email, course, profileImage) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, email, course, profileImage], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, name, email, course, profileImage });
  });
});

// Update student
app.put("/students/:id", (req, res) => {
  const { id } = req.params;
  const { name, email, course, profileImage } = req.body;
  const sql = "UPDATE students SET name=?, email=?, course=?, profileImage=? WHERE id=?";
  db.query(sql, [name, email, course, profileImage, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id, name, email, course, profileImage });
  });
});

// Delete student
app.delete("/students/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM students WHERE id=?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
