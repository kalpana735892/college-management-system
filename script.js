
/* ==========================================
   SRI SRNM POLYTECHNIC COLLEGE
   COLLEGE MANAGEMENT SYSTEM
========================================== */

// LOGIN DETAILS
const USERNAME = "kalpana";
const PASSWORD = "kalpana@123";

// LOAD STUDENTS
let students = [];

try {
    const savedStudents = JSON.parse(localStorage.getItem("students"));
    students = Array.isArray(savedStudents) ? savedStudents : [];
} catch (error) {
    students = [];
}

// SAVE DATA
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

// HTML SAFE TEXT
function safeText(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// LOGIN
document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");

    if (username === USERNAME && password === PASSWORD) {
        message.textContent = "";

        document.getElementById("loginPage").style.display = "none";
        document.getElementById("dashboardPage").style.display = "block";

        showSection("dashboard");
    } else {
        message.textContent = "Invalid Username or Password!";
    }
});

// LOGOUT
function logout() {
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("loginPage").style.display = "block";

    document.getElementById("password").value = "";
}

// SHOW SECTION
function showSection(sectionId) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.hidden = true;
    });

    const selectedSection = document.getElementById(sectionId);

    if (!selectedSection) return;

    selectedSection.hidden = false;

    if (sectionId === "dashboard") updateDashboard();
    if (sectionId === "students") displayStudents();
    if (sectionId === "marks") displayMarks();
    if (sectionId === "attendance") displayAttendance();
    if (sectionId === "rank") displayRanks();
    if (sectionId === "reports") displayReports();
}

// TOTAL MARKS
function getTotal(student) {
    return student.marks.reduce((total, mark) => total + Number(mark), 0);
}

// PERCENTAGE
function getPercentage(student) {
    return (getTotal(student) / 500) * 100;
}

// GRADE
function getGrade(percentage) {
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    return "F";
}

// RANKED STUDENTS
function getRankedStudents() {
    return [...students].sort((a, b) => getTotal(b) - getTotal(a));
}

// DASHBOARD
function updateDashboard() {
    const present = students.filter(s => s.attendance === "Present").length;
    const absent = students.filter(s => s.attendance === "Absent").length;

    const percentage = students.length
        ? (present / students.length) * 100
        : 0;

    const topStudent = getRankedStudents()[0];

    document.getElementById("dashboardCards").innerHTML = `
        <div class="card">
            <h3>Total Students</h3>
            <h2>${students.length}</h2>
        </div>

        <div class="card">
            <h3>Present Students</h3>
            <h2>${present}</h2>
        </div>

        <div class="card">
            <h3>Absent Students</h3>
            <h2>${absent}</h2>
        </div>

        <div class="card">
            <h3>Attendance Percentage</h3>
            <h2>${percentage.toFixed(2)}%</h2>
        </div>

        <div class="card">
            <h3>Top Rank Student</h3>
            <h2>${topStudent ? safeText(topStudent.name) : "No Students"}</h2>
        </div>
    `;
}

// ADD STUDENT
function addStudent() {
    const nameInput = document.getElementById("studentName");
    const regInput = document.getElementById("studentReg");

    const name = nameInput.value.trim();
    const reg = regInput.value.trim();

    if (!name || !reg) {
        alert("Please enter student name and register number.");
        return;
    }

    if (students.some(s => s.reg === reg)) {
        alert("Register number already exists.");
        return;
    }

    students.push({
        name: name,
        reg: reg,
        marks: [0, 0, 0, 0, 0],
        attendance: "Present"
    });

    saveData();
    displayStudents();
    updateDashboard();
}

// STUDENT DETAILS
function displayStudents() {
    const container = document.getElementById("studentCards");

    container.innerHTML = `
        <div class="student-form card">
            <h3>Add New Student</h3>

            <input type="text" id="studentName"
                placeholder="Student Name">

            <input type="text" id="studentReg"
                placeholder="Register Number">

            <button onclick="addStudent()">Add Student</button>
        </div>
    `;

    if (students.length === 0) {
        container.innerHTML += "<p>No students added yet.</p>";
        return;
    }

    getRankedStudents().forEach((student, index) => {
        const percentage = getPercentage(student);

        container.innerHTML += `
            <div class="card">
                <h3>${safeText(student.name)}</h3>
                <p>Register Number: ${safeText(student.reg)}</p>
                <p>Total Marks: ${getTotal(student)} / 500</p>
                <p>Percentage: ${percentage.toFixed(2)}%</p>
                <p>Grade: ${getGrade(percentage)}</p>
                <p>Rank: ${index + 1}</p>
                <p>Attendance: ${safeText(student.attendance)}</p>

                <button onclick="deleteStudent('${encodeURIComponent(student.reg)}')">
                    Delete Student
                </button>
            </div>
        `;
    });
}

// DELETE STUDENT
function deleteStudent(encodedReg) {
    const reg = decodeURIComponent(encodedReg);

    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    students = students.filter(student => student.reg !== reg);

    saveData();
    display
