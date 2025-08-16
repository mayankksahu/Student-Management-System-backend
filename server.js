import express from "express";
import cors from "cors";
import fs from "fs/promises";

const app = express();
app.use(cors());
app.use(express.json());

let students = [];

// Load students from local JSON (full list)
const loadStudents = async () => {
  try {
    const data = await fs.readFile("./dummy_students.json", "utf-8");
    students = JSON.parse(data).map((s) => ({
      ...s,
      course: ["Science", "Math", "Arts", "Commerce"][Math.floor(Math.random() * 4)],
      status: Math.random() > 0.5 ? "active" : "inactive",
    }));
    console.log(`Loaded ${students.length} students`);
  } catch (err) {
    console.error("Failed to load students:", err);
  }
};

// IIFE for top-level await
(async () => {
  await loadStudents();
})();

// Routes
// 1️⃣ Get students with dynamic limit
app.get("/students", (req, res) => {
  let limit = parseInt(req.query.limit) || students.length; // use query param or all
  if (limit > students.length) limit = students.length;
  if (limit < 0) limit = 0;

  res.json(students.slice(0, limit));
});

// 2️⃣ Create new student
app.post("/students", (req, res) => {
  const { name, email, course = "General", status = "active" } = req.body;
  if (!name || !email) return res.status(400).json({ error: "Name & Email required" });

  const newStudent = {
    id: students.length + 1,
    name,
    email,
    course,
    status
  };
  students.push(newStudent);
  res.json(newStudent);
});

// 3️⃣ Get student by id
app.get("/students/:id", (req, res) => {
  const student = students.find((s) => s.id == req.params.id);
  if (!student) return res.status(404).json({ error: "Not found" });
  res.json(student);
});

// 4️⃣ Dashboard stats
app.get("/dashboard/stats", (req, res) => {
  const total = students.length;
  const active = students.filter((s) => s.status === "active").length;
  const inactive = total - active;
  res.json({ total, active, inactive });
});

// Start server
app.listen(5000, () => console.log("Backend running on http://localhost:5000"));
