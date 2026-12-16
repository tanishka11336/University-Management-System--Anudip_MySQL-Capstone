const $ = (selector) => document.querySelector(selector);
let studentsCache = [];
let coursesCache = [];

async function api(path, options) {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || data.error || "Request failed");
  return data;
}

function status(message) {
  const element = $("#status");
  element.textContent = message;
  element.classList.remove("hidden");
  setTimeout(() => element.classList.add("hidden"), 3500);
}

function initials(student) {
  return `${student.FirstName?.[0] || ""}${student.LastName?.[0] || ""}`.toUpperCase();
}

async function loadDashboard() {
  try {
    const data = await api("/api/dashboard");
    $("#stats").innerHTML = [
      ["Students", data.students, "S"],
      ["Courses", data.courses, "C"],
      ["Enrollments", data.enrollments, "E"]
    ].map(([label, value, badge]) => `
      <article class="stat"><div><div class="stat-label">${label}</div><div class="stat-value">${value}</div></div><div class="stat-badge">${badge}</div></article>
    `).join("");

    const max = Math.max(...data.majors.map((item) => item.count), 1);
    $("#major-list").innerHTML = data.majors.map((item) => `
      <div class="major-row"><span>${item.Major || "Unassigned"}</span><div class="bar"><span style="width:${item.count / max * 100}%"></span></div><strong>${item.count}</strong></div>
    `).join("");

    const students = await api("/api/students");
    studentsCache = students;
    $("#recent-students").innerHTML = students.slice(-5).reverse().map((student) => `
      <div class="mini-row"><div><span class="avatar">${initials(student)}</span><strong>${student.FirstName} ${student.LastName}</strong></div><span>${student.Major || "—"}</span></div>
    `).join("");
  } catch (error) {
    status(error.message);
  }
}

async function loadStudents(search = "") {
  try {
    const students = await api(`/api/students?search=${encodeURIComponent(search)}`);
    studentsCache = students;
    $("#student-table").innerHTML = students.map((student) => `
      <tr>
        <td>${student.StudentID}</td>
        <td><strong>${student.FirstName} ${student.LastName}</strong></td>
        <td>${student.DateOfBirth ? String(student.DateOfBirth).slice(0, 10) : "—"}</td>
        <td>${student.Major || "—"}</td>
        <td><button class="action edit" data-id="${student.StudentID}">Edit</button><button class="action danger delete" data-id="${student.StudentID}">Delete</button></td>
      </tr>
    `).join("") || `<tr><td colspan="5">No students found.</td></tr>`;
  } catch (error) {
    status(error.message);
  }
}

async function loadCourses(search = "") {
  try {
    const courses = await api("/api/courses");
    coursesCache = courses;
    const filtered = courses.filter((course) =>
      course.CourseName.toLowerCase().includes(search.toLowerCase())
    );
    $("#course-grid").innerHTML = filtered.map((course) => `
      <article class="course-card">
        <strong>${course.CourseName}</strong>
        <span>Course ID: ${course.CourseID} - ${course.EnrolledStudents.length} enrolled</span>
        <div class="course-students">
          <strong>Enrolled students</strong>
          ${course.EnrolledStudents.length ? course.EnrolledStudents.map((student) => `
            <div class="course-student">
              <span>${student.FirstName} ${student.LastName}</span>
              <small>${student.Major || "Major not assigned"}</small>
            </div>
          `).join("") : `<p class="empty-course">No students enrolled yet.</p>`}
        </div>
        <div class="card-actions">
          <button class="action edit-course" data-id="${course.CourseID}">Edit</button>
          <button class="action danger delete-course" data-id="${course.CourseID}">Delete</button>
        </div>
      </article>
    `).join("");
  } catch (error) {
    status(error.message);
  }
}

async function loadEnrollments() {
  try {
    const rows = await api("/api/enrollments");
    $("#enrollment-table").innerHTML = rows.map((row) => `
      <tr>
        <td>${row.EnrollmentID}</td>
        <td>${row.FirstName} ${row.LastName}</td>
        <td>${row.CourseName}</td>
        <td><button class="action danger delete-enrollment" data-id="${row.EnrollmentID}">Remove</button></td>
      </tr>
    `).join("") || `<tr><td colspan="4">No enrollments found.</td></tr>`;
  } catch (error) {
    status(error.message);
  }
}

function showView(name) {
  document.querySelectorAll(".view").forEach((view) => view.classList.add("hidden"));
  $(`#${name}-view`).classList.remove("hidden");
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === name));
  $("#page-title").textContent = name[0].toUpperCase() + name.slice(1);
  const labels = { students: "+ Add Student", courses: "+ Add Course", enrollments: "+ Add Enrollment" };
  $("#add-record").textContent = labels[name] || "";
  $("#add-record").classList.toggle("hidden", !labels[name]);
}

function openDialog(student) {
  $("#dialog-title").textContent = student ? "Edit Student" : "Add Student";
  $("#student-id").value = student?.StudentID || "";
  $("#first-name").value = student?.FirstName || "";
  $("#last-name").value = student?.LastName || "";
  $("#date-of-birth").value = student?.DateOfBirth ? String(student.DateOfBirth).slice(0, 10) : "";
  $("#major").value = student?.Major || "";
  $("#student-dialog").showModal();
}

function openCourseDialog(course) {
  $("#course-dialog-title").textContent = course ? "Edit Course" : "Add Course";
  $("#course-id").value = course?.CourseID || "";
  $("#course-name").value = course?.CourseName || "";
  $("#course-dialog").showModal();
}

async function openEnrollmentDialog() {
  const [students, courses] = await Promise.all([
    api("/api/students"),
    api("/api/courses")
  ]);
  $("#enrollment-student").innerHTML = students.map((student) =>
    `<option value="${student.StudentID}">${student.FirstName} ${student.LastName} - ${student.Major || "Major not assigned"}</option>`
  ).join("");
  $("#enrollment-course").innerHTML = courses.map((course) =>
    `<option value="${course.CourseID}">${course.CourseName}</option>`
  ).join("");
  const unavailable = !students.length || !courses.length;
  $("#enrollment-empty-message").textContent = !students.length
    ? "Add a student before creating an enrollment."
    : !courses.length ? "Add a course before creating an enrollment." : "";
  $("#enrollment-empty-message").classList.toggle("hidden", !unavailable);
  $("#save-enrollment").disabled = unavailable;
  $("#enrollment-dialog").showModal();
}

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    showView(item.dataset.view);
    if (item.dataset.view === "dashboard") loadDashboard();
    if (item.dataset.view === "students") loadStudents();
    if (item.dataset.view === "courses") loadCourses();
    if (item.dataset.view === "enrollments") loadEnrollments();
  });
});

$("#add-record").addEventListener("click", () => {
  const view = $(".nav-item.active").dataset.view;
  if (view === "students") openDialog();
  if (view === "courses") openCourseDialog();
  if (view === "enrollments") openEnrollmentDialog();
});
$("#close-dialog").addEventListener("click", () => $("#student-dialog").close());
$("#cancel-dialog").addEventListener("click", () => $("#student-dialog").close());
$("#student-search").addEventListener("input", (event) => loadStudents(event.target.value));
$("#course-search").addEventListener("input", (event) => loadCourses(event.target.value));
$("#close-course-dialog").addEventListener("click", () => $("#course-dialog").close());
$("#cancel-course-dialog").addEventListener("click", () => $("#course-dialog").close());
$("#close-enrollment-dialog").addEventListener("click", () => $("#enrollment-dialog").close());
$("#cancel-enrollment-dialog").addEventListener("click", () => $("#enrollment-dialog").close());

$("#course-grid").addEventListener("click", async (event) => {
  const id = event.target.dataset.id;
  if (!id) return;
  if (event.target.classList.contains("edit-course")) {
    openCourseDialog(coursesCache.find((course) => course.CourseID === Number(id)));
  }
  if (event.target.classList.contains("delete-course") && confirm("Delete this course and its enrollments?")) {
    try {
      await api(`/api/courses/${id}`, { method: "DELETE" });
      status("Course deleted.");
      loadCourses($("#course-search").value);
      loadDashboard();
    } catch (error) {
      status(error.message);
    }
  }
});

$("#course-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = $("#course-id").value;
  try {
    await api(id ? `/api/courses/${id}` : "/api/courses", {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ CourseName: $("#course-name").value.trim() })
    });
    $("#course-dialog").close();
    status(id ? "Course updated." : "Course added.");
    loadCourses();
    loadDashboard();
  } catch (error) {
    status(error.message);
  }
});

$("#enrollment-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await api("/api/enrollments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        StudentID: Number($("#enrollment-student").value),
        CourseID: Number($("#enrollment-course").value)
      })
    });
    $("#enrollment-dialog").close();
    status("Enrollment added.");
    loadEnrollments();
    loadCourses($("#course-search").value);
    loadDashboard();
  } catch (error) {
    status(error.message);
  }
});

$("#enrollment-table").addEventListener("click", async (event) => {
  const id = event.target.dataset.id;
  if (!id || !event.target.classList.contains("delete-enrollment")) return;
  if (!confirm("Remove this enrollment?")) return;
  try {
    await api(`/api/enrollments/${id}`, { method: "DELETE" });
    status("Enrollment removed.");
    loadEnrollments();
    loadCourses($("#course-search").value);
    loadDashboard();
  } catch (error) {
    status(error.message);
  }
});

$("#student-table").addEventListener("click", async (event) => {
  const id = event.target.dataset.id;
  if (!id) return;
  if (event.target.classList.contains("edit")) {
    openDialog(studentsCache.find((student) => student.StudentID === Number(id)));
  }
  if (event.target.classList.contains("delete") && confirm("Delete this student?")) {
    try {
      await api(`/api/students/${id}`, { method: "DELETE" });
      status("Student deleted.");
      loadStudents($("#student-search").value);
      loadCourses($("#course-search").value);
      loadDashboard();
    } catch (error) {
      status(error.message);
    }
  }
});

$("#student-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = $("#student-id").value;
  const payload = {
    FirstName: $("#first-name").value.trim(),
    LastName: $("#last-name").value.trim(),
    DateOfBirth: $("#date-of-birth").value,
    Major: $("#major").value.trim()
  };
  try {
    await api(id ? `/api/students/${id}` : "/api/students", {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    $("#student-dialog").close();
    status(id ? "Student updated." : "Student added.");
    loadStudents();
    loadCourses($("#course-search").value);
    loadDashboard();
  } catch (error) {
    status(error.message);
  }
});

loadDashboard();
