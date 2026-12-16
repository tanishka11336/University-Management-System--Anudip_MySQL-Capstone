# University Management System

A full-stack university management web application for managing students, courses, enrollments, and dashboard statistics. The application uses Node.js and Express for its REST API, MySQL for data storage, and a responsive HTML/CSS/JavaScript interface.

## Features

- Dashboard with total student, course, and enrollment counts
- Students grouped by major
- Add, edit, search, and delete student records
- Add, edit, search, and delete course records
- Create and remove student-course enrollments
- Cascade-safe deletion of related enrollment and grade records
- Duplicate enrollment prevention
- Responsive web interface

## Technology Stack

- Node.js
- Express.js
- MySQL
- mysql2
- dotenv
- HTML5
- CSS3
- JavaScript

## Project Structure

```text
.
|-- public/
|   |-- index.html
|   |-- app.js
|   `-- styles.css
|-- UniversityManagement.sql
|-- server.js
|-- package.json
|-- .env.example
`-- README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- MySQL 8.0 or compatible MySQL Server

## Installation

1. Clone the repository and open the project directory.

2. Install the Node.js dependencies:

   ```bash
   npm install
   ```

3. Create the environment file:

   ```bash
   copy .env.example .env
   ```

4. Update `.env` with your MySQL credentials:

   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=UniversityManagement
   ```

5. Initialize the database by opening MySQL Workbench or running:

   ```bash
   mysql -u root -p < UniversityManagement.sql
   ```

   The SQL script creates the `UniversityManagement` database and the required tables:
   `Students`, `Courses`, `Enrollments`, `Professors`, `Departments`, `Grades`, and `Articles`.

## Running the Application

Start the server:

```bash
npm start
```

Open:

```text
http://localhost:3000
```

The server port can be changed with the `PORT` environment variable.

## API Routes

### Dashboard

| Method | Route | Description |
|---|---|---|
| GET | `/api/dashboard` | Returns dashboard counts and major distribution |

### Students

| Method | Route | Description |
|---|---|---|
| GET | `/api/students?search=` | Lists students or searches by name and major |
| POST | `/api/students` | Creates a student |
| PUT | `/api/students/:id` | Updates a student |
| DELETE | `/api/students/:id` | Deletes a student and related records |

### Courses

| Method | Route | Description |
|---|---|---|
| GET | `/api/courses` | Lists courses and their enrolled students |
| POST | `/api/courses` | Creates a course |
| PUT | `/api/courses/:id` | Updates a course |
| DELETE | `/api/courses/:id` | Deletes a course and related records |

### Enrollments

| Method | Route | Description |
|---|---|---|
| GET | `/api/enrollments` | Lists student-course enrollments |
| POST | `/api/enrollments` | Creates an enrollment |
| DELETE | `/api/enrollments/:id` | Removes an enrollment |

## Database Schema

The main application relationships are:

- A student can be enrolled in many courses.
- A course can contain many students.
- `Enrollments` connects `Students` and `Courses`.
- `Grades` belongs to an enrollment.
- `Grades.Grade` is constrained to values from `0` through `100`.

## Development Notes

- Student names are converted to uppercase by the `before_insert_students` SQL trigger.
- Student and course names are validated by the server.
- The SQL script intentionally starts with empty application tables.
- Database credentials are loaded from environment variables and should not be committed.

## License

This project is available for educational and personal use.
