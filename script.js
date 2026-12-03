
/* ==========================================
   SRI SRNM POLYTECHNIC COLLEGE
   COLLEGE MANAGEMENT SYSTEM
========================================== */

// LOGIN DETAILS
const USERNAME = "kalpana";
const PASSWORD = "kalpana@123";

// LOAD STUDENT DATA
let students = [];

try {
    const saved = JSON.parse(localStorage.getItem("students"));
    students = Array.isArray(saved) ? saved : [];
} catch (error) {
    students = [];
}

// VALIDATE STUDENT DATA
students = students.map(student => ({
    name: String(student.name || ""),
    reg: String(student.reg || ""),
    marks: Array.isArray(student.marks)
        ? Array.from({ length: 5 }, (_, i) => {
            const mark = Number(student.marks[i] || 0);
            return Number.isFinite(mark) && mark >= 0 && mark <= 100
                ? mark : 0;
        })
        : [0, 0, 0, 0, 0],
    attendance: student.attendance === "Absent" ? "Absent" : "Present"
}));

let selectedStudentReg = "";

// SAVE DATA
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

// SAFE TEXT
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

    const section = document.getElementById(sectionId);
    if (!section) return;

    section.hidden = false;

    if (sectionId === "dashboard") updateDashboard();
    if (sectionId === "students") displayStudents();
    if (sectionId === "marks") displayMarks();
    if (sectionId === "attendance") displayAttendance();
    if (sectionId === "rank") displayRanks();
    if (sectionId === "reports") displayReports();
}

// TOTAL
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

// RANKING
function getRankedStudents() {
    return [...students].sort((a, b) => getTotal(b) - getTotal(a));
}

function getStudentRank(student) {
    return getRankedStudents().findIndex(s => s.reg === student.reg) + 1;
}

// DASHBOARD
function updateDashboard() {
    const container = document.getElementById("dashboardCards");
    if (!container) return;

    const present = students.filter(s => s.attendance === "Present").length;
    const absent = students.filter(s => s.attendance === "Absent").length;

    const attendancePercentage = students.length
        ? (present / students.length) * 100
        : 0;

    const topStudent = getRankedStudents()[0];

    container.innerHTML = `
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
            <h2>${attendancePercentage.toFixed(2)}%</h2>
        </div>
        <div class="card">
            <h3>Top Rank Student</h3>
            <h2>${topStudent ? safeText(topStudent.name) : "No Students"}</h2>
        </div>
    `;
}

// ADD STUDENT
function addStudent() {
    const name = document.getElementById("studentName").value.trim();
    const reg = document.getElementById("studentReg").value.trim();

    if (!name || !reg) {
        alert("Please enter student name and register number.");
        return;
    }

    if (students.some(s => s.reg === reg)) {
        alert("Register number already exists.");
        return;
    }

    const newStudent = {
        name: name,
        reg: reg,
        marks: [0, 0, 0, 0, 0],
        attendance: "Present"
    };

    students.push(newStudent);
    selectedStudentReg = reg;

    saveData();
    displayStudents();
    updateDashboard();
}

// FIND ONE STUDENT
function findStudent() {
    const name = document.getElementById("searchStudentName").value.trim();
    const reg = document.getElementById("searchStudentReg").value.trim();

    if (!name || !reg) {
        alert("Enter student name and register number.");
        return;
    }

    const student = students.find(s =>
        s.name.toLowerCase() === name.toLowerCase() &&
        s.reg === reg
    );

    if (!student) {
        selectedStudentReg = "";
        displayStudents();
        document.getElementById("studentSearchMessage").textContent =
            "Student not found. Check the name and register number.";
        return;
    }

    selectedStudentReg = student.reg;
    displayStudents();
}

// STUDENT DETAILS
function displayStudents() {
    const container = document.getElementById("studentCards");
    if (!container) return;

    container.innerHTML = `
        <div class="card">
            <h3>Find Student Details</h3>
            <input type="text" id="searchStudentName"
                placeholder="Enter Student Name">
            <input type="text" id="searchStudentReg"
                placeholder="Enter Register Number">
            <button type="button" onclick="findStudent()">Find Student</button>
            <p id="studentSearchMessage"></p>
        </div>

        <div class="student-form card">
            <h3>Add New Student</h3>
            <input type="text" id="studentName" placeholder="Student Name">
            <input type="text" id="studentReg" placeholder="Register Number">
            <button type="button" onclick="addStudent()">Add Student</button>
        </div>
    `;

    if (!selectedStudentReg) return;

    const student = students.find(s => s.reg === selectedStudentReg);
    if (!student) return;

    const percentage = getPercentage(student);
    const rank = getStudentRank(student);

    container.innerHTML += `
        <div class="card">
            <h3>${safeText(student.name)}</h3>
            <p>Register Number: ${safeText(student.reg)}</p>
            <p>Subject 1: ${student.marks[0]}</p>
            <p>Subject 2: ${student.marks[1]}</p>
            <p>Subject 3: ${student.marks[2]}</p>
            <p>Subject 4: ${student.marks[3]}</p>
            <p>Subject 5: ${student.marks[4]}</p>
            <p>Total Marks: ${getTotal(student)} / 500</p>
            <p>Percentage: ${percentage.toFixed(2)}%</p>
            <p>Grade: ${getGrade(percentage)}</p>
            <p>Rank: ${rank}</p>
            <p>Attendance: ${safeText(student.attendance)}</p>
            <button type="button"
                onclick="deleteStudent('${encodeURIComponent(student.reg)}')">
                Delete Student
            </button>
        </div>
    `;
}

// DELETE STUDENT
function deleteStudent(encodedReg) {
    const reg = decodeURIComponent(encodedReg);

    if (!confirm("Are you sure you want to delete this student?")) return;

    students = students.filter(s => s.reg !== reg);
    selectedStudentReg = "";

    saveData();
    displayStudents();
    updateDashboard();
}

// MARKS ENTRY
function displayMarks() {
    const container = document.getElementById("marksContent");
    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No students added yet.</p>";
        return;
    }

    container.innerHTML = students.map(student => `
        <div class="card">
            <h3>${safeText(student.name)}</h3>
            <p>Register Number: ${safeText(student.reg)}</p>

            ${student.marks.map((mark, index) => `
                <label>Subject ${index + 1}</label>
                <input type="number" min="0" max="100"
                    id="mark-${encodeURIComponent(student.reg)}-${index}"
                    value="${mark}">
            `).join("")}

            <button type="button"
                onclick="saveMarks('${encodeURIComponent(student.reg)}')">
                Save Marks
            </button>
        </div>
    `).join("");
}

// SAVE MARKS
function saveMarks(encodedReg) {
    const reg = decodeURIComponent(encodedReg);
    const student = students.find(s => s.reg === reg);
    if (!student) return;

    const newMarks = [];

    for (let i = 0; i < 5; i++) {
        const input = document.getElementById(
            `mark-${encodeURIComponent(reg)}-${i}`
        );

        const value = Number(input.value);

        if (!Number.isInteger(value) || value < 0 || value > 100) {
            alert("Enter marks between 0 and 100.");
            return;
        }

        newMarks.push(value);
    }

    student.marks = newMarks;

    saveData();
    displayMarks();
    updateDashboard();

    alert("Marks saved successfully!");
}

// ATTENDANCE
function displayAttendance() {
    const container = document.getElementById("attendanceContent");
    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No students added yet.</p>";
        return;
    }

    container.innerHTML = students.map(student => `
        <div class="card">
            <h3>${safeText(student.name)}</h3>
            <p>Register Number: ${safeText(student.reg)}</p>

            <select id="attendance-${encodeURIComponent(student.reg)}">
                <option value="Present" ${student.attendance === "Present" ? "selected" : ""}>Present</option>
                <option value="Absent" ${student.attendance === "Absent" ? "selected" : ""}>Absent</option>
            </select>

            <button type="button"
                onclick="saveAttendance('${encodeURIComponent(student.reg)}')">
                Save Attendance
            </button>
        </div>
    `).join("");
}

// SAVE ATTENDANCE
function saveAttendance(encodedReg) {
    const reg = decodeURIComponent(encodedReg);
    const student = students.find(s => s.reg === reg);
    if (!student) return;

    const select = document.getElementById(
        `attendance-${encodeURIComponent(reg)}`
    );

    student.attendance = select.value;

    saveData();
    updateDashboard();
    displayAttendance();

    alert("Attendance saved successfully!");
}

// RANK LIST
function displayRanks() {
    const container = document.getElementById("rankContent");
    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No students available.</p>";
        return;
    }

    container.innerHTML = getRankedStudents().map((student, index) => `
        <div class="card">
            <h3>Rank ${index + 1}</h3>
            <p>Name: ${safeText(student.name)}</p>
            <p>Register Number: ${safeText(student.reg)}</p>
            <p>Total Marks: ${getTotal(student)} / 500</p>
            <p>Percentage: ${getPercentage(student).toFixed(2)}%</p>
        </div>
    `).join("");
}

// STUDENT REPORTS
function displayReports() {
    const container = document.getElementById("reportContent");
    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No reports available.</p>";
        return;
    }

    container.innerHTML = getRankedStudents().map((student, index) => `
        <div class="card">
            <h3>Student Report</h3>
            <p>Name: ${safeText(student.name)}</p>
            <p>Register Number: ${safeText(student.reg)}</p>
            <p>Subject 1: ${student.marks[0]}</p>
            <p>Subject 2: ${student.marks[1]}</p>
            <p>Subject 3: ${student.marks[2]}</p>
            <p>Subject 4: ${student.marks[3]}</p>
            <p>Subject 5: ${student.marks[4]}</p>
            <p>Total: ${getTotal(student)} / 500</p>
            <p>Percentage: ${getPercentage(student).toFixed(2)}%</p>
            <p>Grade: ${getGrade(getPercentage(student))}</p>
            <p>Rank: ${index + 1}</p>
            <p>Attendance: ${safeText(student.attendance)}</p>
        </div>
    `).join("");
}

// INITIALIZE
updateDashboard();
