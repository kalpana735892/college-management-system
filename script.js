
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
    },
    {
        name: "Viji",
        reg: "25582669",
        marks: [0, 0, 0, 0, 0],
        attendance: "Present"
    }
];

// LOAD SAVED STUDENTS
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
        String(student.reg || "").trim() === defaultStudent.reg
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

// SAVE DATA
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

saveData();

let selectedStudentReg = "";

// SAFE TEXT
function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// TOTAL MARKS
function getTotalMarks(student) {
    return student.marks.reduce(
        (total, mark) => total + Number(mark || 0), 0
    );
}

// PERCENTAGE
function getPercentage(student) {
    return getTotalMarks(student) / 5;
}

// RANK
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
}

// INITIALIZE
function initializeApp() {
    updateDashboard();
    displayStudents();
    displayMarks();
    displayAttendance();
    displayRanks();
    displayReports();
    showSection("dashboard");
}

// SHOW SECTION
function showSection(sectionId) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.style.display = "none";
        section.hidden = true;
    });

    const section = document.getElementById(sectionId);

    if (section) {
        section.hidden = false;
        section.style.display = "block";
    }

    if (sectionId === "dashboard") updateDashboard();
    if (sectionId === "students") displayStudents();
    if (sectionId === "marks") displayMarks();
    if (sectionId === "attendance") displayAttendance();
    if (sectionId === "rank") displayRanks();
    if (sectionId === "reports") displayReports();
}

// DASHBOARD
function updateDashboard() {
    const total = students.length;
    const present = students.filter(s => s.attendance === "Present").length;
    const absent = students.filter(s => s.attendance === "Absent").length;

    const percentage = total
        ? ((present / total) * 100).toFixed(1)
        : 0;

    const topStudent = getStudentRanks()[0];
    const container = document.getElementById("dashboardCards");

    if (!container) return;

    container.innerHTML = `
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

// STUDENT DETAILS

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

        <input
            type="text"
            id="newStudentName"
            placeholder="Student Name"
        >

        <input
            type="text"
            id="newStudentReg"
            placeholder="Register Number"
        >

        <button type="button" onclick="addStudent()">
            Add Student
        </button>
    `;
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

    if (!name || !reg) {
        message.textContent = "Enter student name and register number.";
        return;
    }

    if (student) {
        message.textContent = "Student found!";
    } else {
        message.textContent = "Student not found!";
    }
}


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
        message.textContent = "Student not found. Check details.";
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

            <p><b>Total:</b> ${getTotalMarks(student)} / 500</p>
            <p><b>Percentage:</b> ${getPercentage(student).toFixed(2)}%</p>
            <p><b>Attendance:</b> ${safeText(student.attendance)}</p>
            <p><b>Rank:</b> ${rank}</p>

            <button type="button"
                onclick="deleteStudent('${student.reg}')">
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

    if (students.some(s => s.reg === reg)) {
        alert("Register number already exists.");
        return;
    }

    students.push({
        name,
        reg,
        marks: [0, 0, 0, 0, 0],
        attendance: "Present"
    });

    selectedStudentReg = reg;

    saveData();
    refreshAll();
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
    refreshAll();
}

// REFRESH ALL SECTIONS
function refreshAll() {
    updateDashboard();
    displayStudents();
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

        ${students.map(s => `
            <div class="student-card">
                <h3>${safeText(s.name)}</h3>

                <p>Register Number: ${safeText(s.reg)}</p>

                <label>Subject 1</label>
                <input type="number" id="m1_${safeText(s.reg)}"
                    min="0" max="100" value="${s.marks[0]}">

                <label>Subject 2</label>
                <input type="number" id="m2_${safeText(s.reg)}"
                    min="0" max="100" value="${s.marks[1]}">

                <label>Subject 3</label>
                <input type="number" id="m3_${safeText(s.reg)}"
                    min="0" max="100" value="${s.marks[2]}">

                <label>Subject 4</label>
                <input type="number" id="m4_${safeText(s.reg)}"
                    min="0" max="100" value="${s.marks[3]}">

                <label>Subject 5</label>
                <input type="number" id="m5_${safeText(s.reg)}"
                    min="0" max="100" value="${s.marks[4]}">

                <p>Total: ${getTotalMarks(s)} / 500</p>

                <button type="button"
                    onclick="saveMarks('${s.reg}')">
                    Save Marks
                </button>
            </div>
        `).join("")}
    `;
}

// SAVE MARKS
function saveMarks(reg) {
    const student = students.find(s => s.reg === reg);

    if (!student) return;

    const marks = [1, 2, 3, 4, 5].map(number =>
        Number(document.getElementById(`m${number}_${reg}`).value)
    );

    if (marks.some(mark =>
        !Number.isFinite(mark) || mark < 0 || mark > 100
    )) {
        alert("Enter marks between 0 and 100.");
        return;
    }

    student.marks = marks;

    saveData();
    refreshAll();

    alert("Marks saved successfully!");
}

// ATTENDANCE
function displayAttendance() {
    const container = document.getElementById("attendanceContent");

    if (!container) return;

    container.innerHTML = `
        <h2>Attendance</h2>

        ${students.map(s => `
            <div class="student-card">
                <h3>${safeText(s.name)}</h3>

                <p>Register Number: ${safeText(s.reg)}</p>

                <select id="attendance_${safeText(s.reg)}">
                    <option value="Present"
                        ${s.attendance === "Present" ? "selected" : ""}>
                        Present
                    </option>

                    <option value="Absent"
                        ${s.attendance === "Absent" ? "selected" : ""}>
                        Absent
                    </option>
                </select>

                <button type="button"
                    onclick="saveAttendance('${s.reg}')">
                    Save Attendance
                </button>
            </div>
        `).join("")}
    `;
}

// SAVE ATTENDANCE
function saveAttendance(reg) {
    const student = students.find(s => s.reg === reg);

    if (!student) return;

    student.attendance =
        document.getElementById(`attendance_${reg}`).value;

    saveData();
    refreshAll();

    alert("Attendance saved successfully!");
}

// STUDENT RANK
function displayRanks() {
    const container = document.getElementById("rankContent");

    if (!container) return;

    container.innerHTML = `
        <h2>Student Rank List</h2>

        ${getStudentRanks().map((s, index) => `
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
