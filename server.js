require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "UniversityManagement",
  waitForConnections: true,
  connectionLimit: 10
});

app.get("/api/dashboard", async (_req, res) => {
  try {
    const [[studentStats]] = await pool.query(
      "SELECT COUNT(*) AS students, COUNT(DISTINCT Major) AS majors FROM Students"
    );
    const [[courseStats]] = await pool.query(
      "SELECT COUNT(*) AS courses FROM Courses"
    );
    const [[enrollmentStats]] = await pool.query(
      "SELECT COUNT(*) AS enrollments FROM Enrollments"
    );
    const [majors] = await pool.query(
      "SELECT Major, COUNT(*) AS count FROM Students GROUP BY Major ORDER BY count DESC"
    );
    res.json({ ...studentStats, ...courseStats, ...enrollmentStats, majors });
  } catch (error) {
    res.status(500).json({ error: "Unable to load dashboard", detail: error.message });
  }
});

app.get("/api/students", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim();
    let sql = "SELECT * FROM Students";
    const params = [];
    if (search) {
      sql += " WHERE FirstName LIKE ? OR LastName LIKE ? OR Major LIKE ?";
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    sql += " ORDER BY StudentID";
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/students", async (req, res) => {
  try {
    const { FirstName, LastName, DateOfBirth, Major } = req.body;
    if (!FirstName || !LastName) {
      return res.status(400).json({ error: "First name and last name are required." });
    }
    const [result] = await pool.execute(
      "INSERT INTO Students (FirstName, LastName, DateOfBirth, Major) VALUES (?, ?, ?, ?)",
      [FirstName, LastName, DateOfBirth || null, Major || null]
    );
    res.status(201).json({ StudentID: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/students/:id", async (req, res) => {
  try {
    const { FirstName, LastName, DateOfBirth, Major } = req.body;
    await pool.execute(
      "UPDATE Students SET FirstName=?, LastName=?, DateOfBirth=?, Major=? WHERE StudentID=?",
      [FirstName, LastName, DateOfBirth || null, Major || null, req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/students/:id", async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute("DELETE FROM Grades WHERE EnrollmentID IN (SELECT EnrollmentID FROM Enrollments WHERE StudentID = ?)", [req.params.id]);
    await connection.execute("DELETE FROM Enrollments WHERE StudentID = ?", [req.params.id]);
    await connection.execute("DELETE FROM Students WHERE StudentID=?", [req.params.id]);
    await connection.commit();
    res.json({ success: true });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

app.get("/api/courses", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.CourseID, c.CourseName, s.StudentID, s.FirstName, s.LastName, s.Major
       FROM Courses c
       LEFT JOIN Enrollments e ON e.CourseID = c.CourseID
       LEFT JOIN Students s ON s.StudentID = e.StudentID
       ORDER BY c.CourseName, s.LastName, s.FirstName`
    );
    const courses = new Map();
    for (const row of rows) {
      if (!courses.has(row.CourseID)) {
        courses.set(row.CourseID, {
          CourseID: row.CourseID,
          CourseName: row.CourseName,
          EnrolledStudents: []
        });
      }
      if (row.StudentID !== null) {
        courses.get(row.CourseID).EnrolledStudents.push({
          StudentID: row.StudentID,
          FirstName: row.FirstName,
          LastName: row.LastName,
          Major: row.Major
        });
      }
    }
    res.json(Array.from(courses.values()));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/courses", async (req, res) => {
  try {
    const { CourseName } = req.body;
    if (!CourseName?.trim()) {
      return res.status(400).json({ error: "Course name is required." });
    }
    const [result] = await pool.execute(
      "INSERT INTO Courses (CourseName) VALUES (?)",
      [CourseName.trim()]
    );
    res.status(201).json({ CourseID: result.insertId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/courses/:id", async (req, res) => {
  try {
    const { CourseName } = req.body;
    if (!CourseName?.trim()) {
      return res.status(400).json({ error: "Course name is required." });
    }
    await pool.execute(
      "UPDATE Courses SET CourseName=? WHERE CourseID=?",
      [CourseName.trim(), req.params.id]
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/courses/:id", async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(
      "DELETE FROM Grades WHERE EnrollmentID IN (SELECT EnrollmentID FROM Enrollments WHERE CourseID = ?)",
      [req.params.id]
    );
    await connection.execute("DELETE FROM Enrollments WHERE CourseID=?", [req.params.id]);
    await connection.execute("DELETE FROM Courses WHERE CourseID=?", [req.params.id]);
    await connection.commit();
    res.json({ success: true });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

app.get("/api/enrollments", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.EnrollmentID, s.StudentID, s.FirstName, s.LastName,
              c.CourseID, c.CourseName
       FROM Enrollments e
       JOIN Students s ON s.StudentID=e.StudentID
       JOIN Courses c ON c.CourseID=e.CourseID
       ORDER BY e.EnrollmentID`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/enrollments", async (req, res) => {
  try {
    const { StudentID, CourseID } = req.body;
    const studentId = Number(StudentID);
    const courseId = Number(CourseID);
    if (!Number.isInteger(studentId) || studentId < 1 ||
        !Number.isInteger(courseId) || courseId < 1) {
      return res.status(400).json({ error: "Student and course are required." });
    }
    const [existing] = await pool.execute(
      "SELECT EnrollmentID FROM Enrollments WHERE StudentID=? AND CourseID=?",
      [studentId, courseId]
    );
    if (existing.length) {
      return res.status(409).json({ error: "This student is already enrolled in this course." });
    }
    const [result] = await pool.execute(
      "INSERT INTO Enrollments (StudentID, CourseID) VALUES (?, ?)",
      [studentId, courseId]
    );
    res.status(201).json({ EnrollmentID: result.insertId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "This student is already enrolled in this course." });
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ error: "The selected student or course no longer exists." });
    }
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/enrollments/:id", async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute("DELETE FROM Grades WHERE EnrollmentID=?", [req.params.id]);
    await connection.execute("DELETE FROM Enrollments WHERE EnrollmentID=?", [req.params.id]);
    await connection.commit();
    res.json({ success: true });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: error.message });
  } finally {
    connection.release();
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`University Management System running at http://localhost:${process.env.PORT || 3000}`);
});
