/*
Capstone Project: University Management System
MySQL examples and schema for the University Management System.
The schema starts without sample records and does not drop existing databases.

Run in MySQL Workbench or the MySQL command line:
  mysql -u root -p < UniversityManagement.sql
*/

-- Step 1: Create a database
CREATE DATABASE IF NOT EXISTS UniversityManagement;
USE UniversityManagement;

-- Step 2: Create the Students table
CREATE TABLE IF NOT EXISTS Students (
    StudentID INT AUTO_INCREMENT PRIMARY KEY,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    DateOfBirth DATE,
    Major VARCHAR(100)
);

-- Step 3: Tables intentionally start empty. Add records through the app.

-- Step 4: Add a comment
-- This is a comment describing the Students table.

-- Step 5: SELECT
SELECT * FROM Students;

-- Step 6: SELECT DISTINCT
SELECT DISTINCT Major FROM Students;

-- Step 7: WHERE
SELECT * FROM Students
WHERE Major = 'Computer Science';

-- Step 8: Data types
/* StudentID uses INT, names and majors use VARCHAR, and DateOfBirth uses DATE. */

-- Step 9: LIMIT
SELECT * FROM Students LIMIT 2;

-- Step 10: Aliases
SELECT
    FirstName AS 'First Name',
    LastName AS 'Last Name'
FROM Students;

-- Step 11: AUTO_INCREMENT
/* StudentID is an AUTO_INCREMENT column, so MySQL generates a unique ID. */

-- Step 12: NOT NULL
/* FirstName and LastName cannot be NULL. */

-- Step 13: Primary key
/* StudentID is the primary key of Students. */

-- Step 14: Foreign keys and supporting tables
CREATE TABLE IF NOT EXISTS Courses (
    CourseID INT AUTO_INCREMENT PRIMARY KEY,
    CourseName VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS Enrollments (
    EnrollmentID INT AUTO_INCREMENT PRIMARY KEY,
    StudentID INT NOT NULL,
    CourseID INT NOT NULL,
    UNIQUE KEY uq_enrollment_student_course (StudentID, CourseID),
    FOREIGN KEY (StudentID) REFERENCES Students(StudentID),
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID)
);

-- Step 15: UNIQUE constraint
CREATE TABLE IF NOT EXISTS Professors (
    ProfessorID INT AUTO_INCREMENT PRIMARY KEY,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Email VARCHAR(100) UNIQUE
);

-- Step 16: DEFAULT constraint
CREATE TABLE IF NOT EXISTS Departments (
    DepartmentID INT AUTO_INCREMENT PRIMARY KEY,
    DepartmentName VARCHAR(100) NOT NULL,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Step 17: CHECK constraint
CREATE TABLE IF NOT EXISTS Grades (
    GradeID INT AUTO_INCREMENT PRIMARY KEY,
    EnrollmentID INT NOT NULL,
    Grade DECIMAL(5, 2) NOT NULL,
    FOREIGN KEY (EnrollmentID) REFERENCES Enrollments(EnrollmentID),
    CONSTRAINT chk_grade CHECK (Grade >= 0 AND Grade <= 100)
);

-- Step 18: AND
SELECT * FROM Students
WHERE Major = 'Computer Science'
  AND DateOfBirth < '2001-01-01';

-- Step 19: OR
SELECT * FROM Students
WHERE Major = 'Computer Science'
   OR Major = 'Electrical Engineering';

-- Step 20: NOT
SELECT * FROM Students
WHERE NOT Major = 'Mechanical Engineering';

-- Step 21: IN
SELECT * FROM Students
WHERE Major IN ('Computer Science', 'Electrical Engineering');

-- Step 22: LIKE
SELECT * FROM Students
WHERE FirstName LIKE 'J%';

-- Step 23: BETWEEN
SELECT * FROM Students
WHERE DateOfBirth BETWEEN '2000-01-01' AND '2001-12-31';

-- Step 24: String functions
SELECT UPPER(FirstName) AS UpperName,
       LOWER(LastName) AS LowerName
FROM Students;

-- Step 25: Numeric functions
SELECT AVG(StudentID) AS AverageID,
       MAX(StudentID) AS MaximumID,
       MIN(StudentID) AS MinimumID
FROM Students;

-- Step 26: Date functions
SELECT YEAR(DateOfBirth) AS BirthYear
FROM Students;

-- Step 27: Aggregate functions
SELECT COUNT(*) AS StudentCount,
       AVG(StudentID) AS AverageID
FROM Students;

-- Step 28: ORDER BY
SELECT * FROM Students
ORDER BY LastName ASC;

-- Step 29: CASE
SELECT StudentID,
       Major,
       CASE
           WHEN Major = 'Computer Science' THEN 'CS'
           WHEN Major = 'Mechanical Engineering' THEN 'ME'
           ELSE 'EE'
       END AS ShortMajor
FROM Students;

-- Step 30: UPDATE
SELECT * FROM Students WHERE StudentID = 1;

-- Step 31: INNER JOIN
SELECT Students.FirstName,
       Students.LastName,
       Courses.CourseName
FROM Enrollments
INNER JOIN Students ON Enrollments.StudentID = Students.StudentID
INNER JOIN Courses ON Enrollments.CourseID = Courses.CourseID;

-- Step 32: LEFT JOIN
SELECT Students.FirstName,
       Students.LastName,
       Courses.CourseName
FROM Students
LEFT JOIN Enrollments ON Students.StudentID = Enrollments.StudentID
LEFT JOIN Courses ON Enrollments.CourseID = Courses.CourseID;

-- Step 33: RIGHT JOIN
SELECT Students.FirstName,
       Courses.CourseName
FROM Students
RIGHT JOIN Enrollments ON Students.StudentID = Enrollments.StudentID
RIGHT JOIN Courses ON Enrollments.CourseID = Courses.CourseID;

-- Step 34: CROSS JOIN
SELECT Students.FirstName,
       Courses.CourseName
FROM Students
CROSS JOIN Courses;

-- Step 35: FULL JOIN equivalent in MySQL
SELECT Students.FirstName, Courses.CourseName
FROM Students
LEFT JOIN Enrollments ON Students.StudentID = Enrollments.StudentID
LEFT JOIN Courses ON Enrollments.CourseID = Courses.CourseID
UNION
SELECT Students.FirstName, Courses.CourseName
FROM Courses
LEFT JOIN Enrollments ON Courses.CourseID = Enrollments.CourseID
LEFT JOIN Students ON Enrollments.StudentID = Students.StudentID;

-- Step 36: Create an index
CREATE INDEX idx_major ON Students(Major);

-- Step 37: Show indexes
SHOW INDEXES FROM Students;

-- Step 38: Unique index
CREATE UNIQUE INDEX idx_email ON Professors(Email);

-- Step 39: Clustered index
/* In MySQL InnoDB, the primary key automatically creates the clustered index. */

-- Steps 40-44: Create and grant a database user separately for your environment.

-- Step 45: Trigger
DROP TRIGGER IF EXISTS before_insert_students;
DELIMITER //
CREATE TRIGGER before_insert_students
BEFORE INSERT ON Students
FOR EACH ROW
BEGIN
    SET NEW.FirstName = UPPER(NEW.FirstName);
END //
DELIMITER ;

-- Step 46: View
DROP VIEW IF EXISTS CS_Students;
CREATE VIEW CS_Students AS
SELECT FirstName, LastName
FROM Students
WHERE Major IN ('Computer Science', 'Software Engineering', 'Data Science');

SELECT * FROM CS_Students;

-- Step 47: Regular expressions
SELECT * FROM Students
WHERE FirstName REGEXP '^A';

-- Step 48: Full-text search
CREATE TABLE IF NOT EXISTS Articles (
    ArticleID INT AUTO_INCREMENT PRIMARY KEY,
    Title VARCHAR(200),
    Content TEXT,
    FULLTEXT KEY ft_articles (Title, Content)
) ENGINE=InnoDB;

SELECT * FROM Articles
WHERE MATCH(Title, Content) AGAINST('MySQL');

-- Step 49: Transactions
START TRANSACTION;
COMMIT;

-- Step 50: HAVING
SELECT Major, COUNT(*) AS NumStudents
FROM Students
GROUP BY Major
HAVING COUNT(*) > 1;

-- Step 51: GROUP BY
SELECT Major, COUNT(*) AS NumStudents
FROM Students
GROUP BY Major;

-- Step 52: Stored procedure
DROP PROCEDURE IF EXISTS GetStudentsByMajor;
DELIMITER //
CREATE PROCEDURE GetStudentsByMajor(IN majorName VARCHAR(100))
BEGIN
    SELECT * FROM Students
    WHERE Major = majorName;
END //
DELIMITER ;

CALL GetStudentsByMajor('Software Engineering');

