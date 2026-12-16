# University Management System - MySQL Capstone

This project includes a MySQL-backed University Management System with a
responsive web dashboard for students, courses, and course enrollments.

## Requirements

- MySQL 8.0 or later
- A MySQL account with administrative privileges
- MySQL Workbench or the MySQL command-line client

## Run the Project

Open a terminal and run:

```powershell
mysql -u root -p < "C:\Users\Tanishka\Desktop\Anudip_project\UniversityManagement.sql"
```

Alternatively, open `UniversityManagement.sql` in MySQL Workbench, select all,
and execute it.

## Database setup

`UniversityManagement.sql` creates the database schema without adding sample
students, courses, or enrollments. It does not drop the database, so rerunning
the setup will not erase records created in the application. It also does not
remove sample records from a database created by an older version; application
startup never clears stored records. Create or choose a MySQL account and
configure its credentials in `.env`; do not use a shared hard-coded database
password.

## Web Interface

The project also includes a responsive web dashboard.

1. Install Node.js dependencies:

```powershell
npm install
```

2. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in `.env`.
3. Run the SQL script to create the tables.
4. Start the web app:

```powershell
npm start
```

Open `http://localhost:3000`.

Add students and their majors in the Students section, add courses in Courses,
then create student-course records in Enrollments. A course card displays its
enrolled students and their majors. A student can only be enrolled in the same
course once.
