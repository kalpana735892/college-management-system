
/* ==========================================
   SRI SRNM POLYTECHNIC COLLEGE, SATTUR
   COLLEGE MANAGEMENT SYSTEM
   SCRIPT.JS
========================================== */

// LOGIN DETAILS
const USERNAME = "kalpana";
const PASSWORD = "kalpana@123";

// DEFAULT STUDENTS
const defaultStudents = [
    {
        name: "Kalpana S",
        reg: "25582663",
        marks: [90, 90, 90, 90, 90],
        attendance: "Present"
    },
    {
        name: "Kalaiselvi G",
        reg: "25582662",
        marks: [80, 80, 80, 80, 80],
        attendance: "Present"
    },
    {
        name: "Karthika P",
        reg: "25582665",
        marks: [85, 85, 85, 85, 85],
        attendance: "Present"
    },
    {
        name: "Manimeghalai R",
        reg: "25582666",
        marks: [80, 80, 80, 80, 80],
        attendance: "Present"
    }
];

// LOAD AND PRESERVE SAVED STUDENTS
let students = [];

try {
    const savedStudents = JSON.parse(localStorage.getItem("students"));

    if (Array.isArray(savedStudents)) {
        students = savedStudents;
    }
} catch (error) {
    students = [];
}

// ADD ONLY MISSING DEFAULT STUDENTS
defaultStudents.forEach(defaultStudent => {
    const exists = students.some(student =>
        String(student.reg).trim() === defaultStudent.reg
    );

    if (!exists) {
        students.push({ ...defaultStudent });
    }
});

// NORMALIZE STUDENT DATA
students = students.map(student => {
    let marks = student.marks;

    if (!Array.isArray(marks)) {
        marks = [Number(marks) || 0, 0, 0, 0, 0];
    }

    marks = marks.slice(0, 5);

    while (marks.length < 5) {
        marks.push(0);
    }

    return {
        ...student,
        name: String(student.name || "").trim(),
        reg: String(student.reg || "").trim(),
        marks: marks.map(mark => Number(mark) || 0),
        attendance: student.attendance || "Present"
    };
});

let selectedStudentReg = "";

// SAVE DATA
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

// INITIAL SAVE
saveData();

// SAFE HTML TEXT
function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// STUDENT TOTAL MARKS
function getTotalMarks(student) {
    return student.marks.reduce((total, mark) => total + Number(mark || 0), 0);
}

// STUDENT PERCENTAGE
function getPercentage(student) {
    return (getTotalMarks(student) / 500) * 100;
}

// RANK LIST
function getStudentRanks() {
    return [...students].sort((a, b) =>
        getTotalMarks(b) - getTotalMarks(a)
    );
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        if (username === USERNAME && password === PASSWORD) {
            document.getElementById("loginPage").style.display = "none";
            document.getElementById("dashboardPage").style.display = "block";

            initializeApp();
        } else {
            document.getElementById("loginMessage").textContent =
                "Invalid username or password!";
        }
    });
}

// LOGOUT
function logout() {
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
}

// SHOW SECTION
function showSection(sectionId) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.style.display = "none";
    });

    const selectedSection = document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.style.display = "block";
    }

    if (sectionId === "dashboard") updateDashboard();
    if (sectionId === "students") displayStudents();
    if (sectionId === "marks") displayMarks();
    if (sectionId === "attendance") displayAttendance();
    if (sectionId === "rank") displayRanks();
    if (sectionId === "reports") displayReports();
}

// INITIALIZE APP
function initializeApp() {
    updateDashboard();
    displayStudents();
    displayMarks();
    displayAttendance();
    displayRanks();
    displayReports();

    showSection("dashboard");
}

// DASHBOARD
function updateDashboard() {
    const total = students.length;
    const present = students.filter(s => s.attendance === "Present").length;
    const absent = students.filter(s => s.attendance === "Absent").length;

    const percentage = total > 0
        ? ((present / total) * 100).toFixed(1)
        : 0;

    const topStudent = getStudentRanks()[0];

    const dashboard = document.getElementById("dashboardCards");

    if (dashboard) {
        dashboard.innerHTML = `
            <div class="stat-card">
                <h3>Total Students</h3>
                <h2>${total}</h2>
            </div>

            <div class="stat-card">
                <h3>Present Students</h3>
                <h2>${present}</h2>
            </div>

            <div class="stat-card">
                <h3>Absent Students</h3>
                <h2>${absent}</h2>
            </div>

            <div class="stat-card">
                <h3>Attendance Percentage</h3>
                <h2>${percentage}%</h2>
            </div>

            <div class="stat-card">
                <h3>Top Rank Student</h3>
                <h2>${topStudent ? safeText(topStudent.name) : "No Student"}</h2>
            </div>
        `;
    }
}

// STUDENT DETAILS
function displayStudents() {
    const container = document.getElementById("studentCards");

    if (!container) return;

    container.innerHTML = `
        <h2>Find Student</h2>

        <div class="student-search">
            <input
                type="text"
                id="searchStudentName"
                placeholder="Enter Student Name"
            >

            <input
                type="text"
                id="searchStudentReg"
                placeholder="Enter Register Number"
            >

            <button type="button" onclick="findStudent()">
                Find Student
            </button>

            <p id="studentSearchMessage"></p>
        </div>

        <hr>

        <h2>Add New Student</h2>

        <input type="text" id="newStudentName" placeholder="Student Name">
        <input type="text" id="newStudentReg" placeholder="Register Number">

        <button type="button" onclick="addStudent()">
            Add Student
        </button>

        <div id="studentDetails"></div>
    `;

    displaySelectedStudent();
}

// FIND STUDENT
function findStudent() {
    const name = document.getElementById("searchStudentName")
        .value.trim().toLowerCase();

    const reg = document.getElementById("searchStudentReg")
        .value.trim();

    const student = students.find(s =>
        s.name.trim().toLowerCase() === name &&
        s.reg.trim() === reg
    );

    const message = document.getElementById("studentSearchMessage");

    if (!student) {
        selectedStudentReg = "";
        message.textContent =
            "Student not found. Check name and register number.";

        displaySelectedStudent();
        return;
    }

    selectedStudentReg = student.reg;
    message.textContent = "Student found!";
    displaySelectedStudent();
}

// DISPLAY SELECTED STUDENT
function displaySelectedStudent() {
    const container = document.getElementById("studentDetails");

    if (!container) return;

    const student = students.find(s =>
        s.reg === selectedStudentReg
    );

    if (!student) {
        container.innerHTML = "<p>Search a student to view details.</p>";
        return;
    }

    const rank = getStudentRanks().findIndex(s =>
        s.reg === student.reg
    ) + 1;

    container.innerHTML = `
        <div class="student-card">
            <h2>${safeText(student.name)}</h2>

            <p><b>Register Number:</b> ${safeText(student.reg)}</p>

            <p><b>Subject 1:</b> ${student.marks[0]}</p>
            <p><b>Subject 2:</b> ${student.marks[1]}</p>
            <p><b>Subject 3:</b> ${student.marks[2]}</p>
            <p><b>Subject 4:</b> ${student.marks[3]}</p>
            <p><b>Subject 5:</b> ${student.marks[4]}</p>

            <p><b>Total Marks:</b> ${getTotalMarks(student)} / 500</p>

            <p><b>Percentage:</b> ${getPercentage(student).toFixed(2)}%</p>

            <p><b>Attendance:</b> ${safeText(student.attendance)}</p>

            <p><b>Rank:</b> ${rank}</p>

            <button type="button" onclick="deleteStudent('${student.reg}')">
                Delete Student
            </button>
        </div>
    `;
}

// ADD STUDENT
function addStudent() {
    const name = document.getElementById("newStudentName").value.trim();
    const reg = document.getElementById("newStudentReg").value.trim();

    if (!name || !reg) {
        alert("Please enter student name and register number.");
        return;
    }

    const exists = students.some(s => s.reg === reg);

    if (exists) {
        alert("This register number already exists.");
        return;
    }

    students.push({
        name: name,
        reg: reg,
        marks: [0, 0, 0, 0, 0],
        attendance: "Present"
    });

    selectedStudentReg = reg;

    saveData();
    displayStudents();
    updateDashboard();
    displayMarks();
    displayAttendance();
    displayRanks();
    displayReports();
}

// DELETE STUDENT
function deleteStudent(reg) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    students = students.filter(s => s.reg !== reg);

    if (selectedStudentReg === reg) {
        selectedStudentReg = "";
    }

    saveData();
    displayStudents();
    updateDashboard();
    displayMarks();
    displayAttendance();
    displayRanks();
    displayReports();
}

// MARKS ENTRY
function displayMarks() {
    const container = document.getElementById("marksContent");

    if (!container) return;

    container.innerHTML = `
        <h2>Marks Entry</h2>

        <label>Select Student</label>
        <select id="marksStudentReg">
            ${students.map(s => `
                <option value="${safeText(s.reg)}">
                    ${safeText(s.name)} - ${safeText(s.reg)}
                </option>
            `).join("")}
        </select>

        <p>Enter marks for 5 subjects (0–100)</p>

        <input type="number" id="subject1" min="0" max="100" placeholder="Subject 1">
        <input type="number" id="subject2" min="0" max="100" placeholder="Subject 2">
        <input type="number" id="subject3" min="0" max="100" placeholder="Subject 3">
        <input type="number" id="subject4" min="0" max="100" placeholder="Subject 4">
        <input type="number" id="subject5" min="0" max="100" placeholder="Subject 5">

        <button type="button" onclick="saveMarks()">Save Marks</button>

        <div id="marksTable"></div>
    `;

    showMarksTable();
}

// SAVE MARKS
function saveMarks() {
    const reg = document.getElementById("marksStudentReg").value;

    const marks = [
        "subject1", "subject2", "subject3", "subject4", "subject5"
    ].map(id => Number(document.getElementById(id).value));

    if (marks.some(mark =>
        !Number.isFinite(mark) || mark < 0 || mark > 100
    )) {
        alert("Enter valid marks between 0 and 100 for all subjects.");
        return;
    }

    const student = students.find(s => s.reg === reg);

    if (!student) return;

    student.marks = marks;

    saveData();
    displayMarks();
    updateDashboard();
    displayRanks();
    displayReports();

    alert("Marks saved successfully!");
}

// MARKS TABLE
function showMarksTable() {
    const table = document.getElementById("marksTable");

    if (!table) return;

    table.innerHTML = `
        <h3>Student Marks</h3>

        ${students.map(s => `
            <div class="student-card">
                <b>${safeText(s.name)}</b>
                <p>Register Number: ${safeText(s.reg)}</p>
                <p>Marks: ${s.marks.join(" | ")}</p>
                <p>Total: ${getTotalMarks(s)} / 500</p>
                <p>Percentage: ${getPercentage(s).toFixed(2)}%</p>
            </div>
        `).join("")}
    `;
}

// ATTENDANCE
function displayAttendance() {
    const container = document.getElementById("attendanceContent");

    if (!container) return;

    container.innerHTML = `
        <h2>Attendance</h2>

        <label>Select Student</label>

        <select id="attendanceStudentReg">
            ${students.map(s => `
                <option value="${safeText(s.reg)}">
                    ${safeText(s.name)} - ${safeText(s.reg)}
                </option>
            `).join("")}
        </select>

        <select id="attendanceStatus">
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
        </select>

        <button type="button" onclick="saveAttendance()">
            Save Attendance
        </button>

        <div id="attendanceTable"></div>
    `;

    showAttendanceTable();
}

// SAVE ATTENDANCE
function saveAttendance() {
    const reg = document.getElementById("attendanceStudentReg").value;
    const status = document.getElementById("attendanceStatus").value;

    const student = students.find(s => s.reg === reg);

    if (!student) return;

    student.attendance = status;

    saveData();
    displayAttendance();
    updateDashboard();
    displayStudents();
    displayReports();

    alert("Attendance saved successfully!");
}

// ATTENDANCE TABLE
function showAttendanceTable() {
    const table = document.getElementById("attendanceTable");

    if (!table) return;

    table.innerHTML = `
        <h3>Attendance Records</h3>

        ${students.map(s => `
            <div class="student-card">
                <b>${safeText(s.name)}</b>
                <p>Register Number: ${safeText(s.reg)}</p>
                <p>Attendance: ${safeText(s.attendance)}</p>
            </div>
        `).join("")}
    `;
}

// RANK LIST
function displayRanks() {
    const container = document.getElementById("rankContent");

    if (!container) return;

    const rankedStudents = getStudentRanks();

    container.innerHTML = `
        <h2>Student Rank List</h2>

        ${rankedStudents.map((s, index) => `
            <div class="student-card">
                <h3>Rank ${index + 1}</h3>
                <p><b>Name:</b> ${safeText(s.name)}</p>
                <p><b>Register Number:</b> ${safeText(s.reg)}</p>
                <p><b>Total Marks:</b> ${getTotalMarks(s)} / 500</p>
                <p><b>Percentage:</b> ${getPercentage(s).toFixed(2)}%</p>
            </div>
        `).join("")}
    `;
}

// REPORTS
function displayReports() {
    const container = document.getElementById("reportContent");

    if (!container) return;

    container.innerHTML = `
        <h2>Student Reports</h2>

        ${students.map(s => `
            <div class="student-card">
                <h3>${safeText(s.name)}</h3>
                <p>Register Number: ${safeText(s.reg)}</p>
                <p>Total Marks: ${getTotalMarks(s)} / 500</p>
                <p>Percentage: ${getPercentage(s).toFixed(2)}%</p>
                <p>Attendance: ${safeText(s.attendance)}</p>
            </div>
        `).join("")}
    `;
}
