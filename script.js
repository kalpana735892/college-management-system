
/* ==========================================
   SRI SRNM POLYTECHNIC COLLEGE
   COLLEGE MANAGEMENT SYSTEM
========================================== */

// LOGIN DETAILS
const USERNAME = "kalpana";
const PASSWORD = "kalpana@123";

// DEFAULT STUDENTS
const defaultStudents = [
    {
        name: "Kalpana S",
        reg: "25582663",
        marks: [90, 80, 70, 60, 95],
        attendance: "Present"
    },
    {
        name: "Kalaiselvi G",
        reg: "25582662",
        marks: [80, 50, 60, 83, 90],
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
        marks: [79, 80, 90, 50, 60],
        attendance: "Present"
    }
];

// LOAD SAVED STUDENTS
let students = [];

try {
    const savedStudents = JSON.parse(localStorage.getItem("students"));

    if (Array.isArray(savedStudents)) {
        students = savedStudents;
    } else {
        students = [...defaultStudents];
    }
} catch (error) {
    students = [...defaultStudents];
}

// ADD ONLY MISSING DEFAULT STUDENTS
defaultStudents.forEach(defaultStudent => {
    const exists = students.some(
        student => student.reg === defaultStudent.reg
    );

    if (!exists) {
        students.push(defaultStudent);
    }
});

// SAVE DATA
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

// INITIAL SAVE
saveData();

// GET AVERAGE MARK
function getAverage(student) {
    if (Array.isArray(student.marks)) {
        if (student.marks.length === 0) return 0;

        const total = student.marks.reduce(
            (sum, mark) => sum + Number(mark || 0), 0
        );

        return total / student.marks.length;
    }

    return Number(student.marks || 0);
}

// GET RANKED STUDENTS
function getStudentRanks() {
    return [...students].sort(
        (a, b) => getAverage(b) - getAverage(a)
    );
}

// LOGIN
function login(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");

    if (username === USERNAME && password === PASSWORD) {
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("dashboardPage").style.display = "block";

        message.textContent = "";

        refreshAll();
        showSection("dashboard");
    } else {
        message.textContent = "Invalid Username or Password!";
    }
}

// LOGOUT
function logout() {
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";

    document.getElementById("loginForm").reset();
    document.getElementById("loginMessage").textContent = "";
}

// SHOW SECTION
function showSection(sectionName) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.hidden = true;
    });

    const selectedSection = document.getElementById(sectionName);

    if (selectedSection) {
        selectedSection.hidden = false;
    }

    refreshAll();
}

// DASHBOARD
function displayDashboard() {
    const container = document.getElementById("dashboardCards");
    if (!container) return;

    const total = students.length;
    const present = students.filter(
        student => student.attendance === "Present"
    ).length;

    const absent = total - present;
    const percentage = total > 0
        ? ((present / total) * 100).toFixed(1)
        : 0;

    const topStudent = getStudentRanks()[0];

    container.innerHTML = `
        <div class="dashboard-card">
            <h3>Total Students</h3>
            <h2>${total}</h2>
        </div>

        <div class="dashboard-card">
            <h3>Present Students</h3>
            <h2>${present}</h2>
        </div>

        <div class="dashboard-card">
            <h3>Absent Students</h3>
            <h2>${absent}</h2>
        </div>

        <div class="dashboard-card">
            <h3>Attendance Percentage</h3>
            <h2>${percentage}%</h2>
        </div>

        <div class="dashboard-card">
            <h3>Top Rank Student</h3>
            <h2>${topStudent ? topStudent.name : "N/A"}</h2>
        </div>
    `;
}

// STUDENT DETAILS
function displayStudents() {
    const container = document.getElementById("studentCards");
    if (!container) return;

    container.innerHTML = `
        <div class="student-search">
            <h3>Find Student</h3>

            <input
                type="text"
                id="findStudentName"
                placeholder="Enter Student Name"
            >

            <input
                type="text"
                id="findStudentReg"
                placeholder="Enter Register Number"
            >

            <button type="button" onclick="findStudent()">
                Find Student
            </button>

            <p id="findMessage"></p>
        </div>

        <hr>

        <div class="add-student">
            <h3>Add New Student</h3>

            <input
                type="text"
                id="newStudentName"
                placeholder="Enter Student Name"
            >

            <input
                type="text"
                id="newStudentReg"
                placeholder="Enter Register Number"
            >

            <button type="button" onclick="addStudent()">
                Add Student
            </button>

            <p id="addMessage"></p>
        </div>
    `;
}

// FIND STUDENT
function findStudent() {
    const name = document.getElementById("findStudentName")
        .value.trim().toLowerCase();

    const reg = document.getElementById("findStudentReg")
        .value.trim();

    const message = document.getElementById("findMessage");

    const student = students.find(item =>
        item.name.toLowerCase() === name &&
        item.reg === reg
    );

    if (student) {
        message.textContent = "Student found: " + student.name;
    } else {
        message.textContent = "Student not found!";
    }
}

// ADD STUDENT
function addStudent() {
    const name = document.getElementById("newStudentName")
        .value.trim();

    const reg = document.getElementById("newStudentReg")
        .value.trim();

    const message = document.getElementById("addMessage");

    if (!name || !reg) {
        message.textContent = "Please enter Name and Register Number.";
        return;
    }

    const exists = students.some(student => student.reg === reg);

    if (exists) {
        message.textContent = "Register Number already exists!";
        return;
    }

    students.push({
        name: name,
        reg: reg,
        marks: [0, 0, 0, 0, 0],
        attendance: "Present"
    });

    saveData();
    refreshAll();

    message = document.getElementById("addMessage");
    if (message) {
        message.textContent = "Student added successfully!";
    }
}

// MARKS ENTRY
function displayMarks() {
    const container = document.getElementById("marksContent");
    if (!container) return;

    container.innerHTML = `
        <h3>Enter Student Marks</h3>

        <label>Choose Student</label>
        <select id="marksStudent">
            ${students.map((student, index) => `
                <option value="${index}">
                    ${student.name} - ${student.reg}
                </option>
            `).join("")}
        </select>

        <div class="marks-inputs">
            ${[1, 2, 3, 4, 5].map((number, index) => `
                <input
                    type="number"
                    id="mark${index}"
                    min="0"
                    max="100"
                    placeholder="Subject ${number}"
                    value="0"
                >
            `).join("")}
        </div>

        <button type="button" onclick="saveMarks()">
            Save Marks
        </button>

        <p id="marksMessage"></p>
    `;

    loadSelectedMarks();
    document.getElementById("marksStudent").addEventListener(
        "change",
        loadSelectedMarks
    );
}

// LOAD SELECTED STUDENT MARKS
function loadSelectedMarks() {
    const select = document.getElementById("marksStudent");
    if (!select || students.length === 0) return;

    const student = students[Number(select.value)];

    for (let i = 0; i < 5; i++) {
        document.getElementById("mark" + i).value =
            student.marks[i] ?? 0;
    }
}

// SAVE MARKS
function saveMarks() {
    const index = Number(document.getElementById("marksStudent").value);
    const marks = [];

    for (let i = 0; i < 5; i++) {
        const value = Number(document.getElementById("mark" + i).value);

        if (value < 0 || value > 100 || !Number.isFinite(value)) {
            document.getElementById("marksMessage").textContent =
                "Marks must be between 0 and 100.";
            return;
        }

        marks.push(value);
    }

    students[index].marks = marks;

    saveData();
    refreshAll();

    document.getElementById("marksMessage").textContent =
        "Marks saved successfully!";
}

// ATTENDANCE
function displayAttendance() {
    const container = document.getElementById("attendanceContent");
    if (!container) return;

    container.innerHTML = `
        <h3>Student Attendance</h3>

        ${students.map((student, index) => `
            <div class="attendance-row">
                <span>${student.name} - ${student.reg}</span>

                <select id="attendance${index}">
                    <option value="Present"
                        ${student.attendance === "Present" ? "selected" : ""}>
                        Present
                    </option>

                    <option value="Absent"
                        ${student.attendance === "Absent" ? "selected" : ""}>
                        Absent
                    </option>
                </select>
            </div>
        `).join("")}

        <button type="button" onclick="saveAttendance()">
            Save Attendance
        </button>

        <p id="attendanceMessage"></p>
    `;
}

// SAVE ATTENDANCE
function saveAttendance() {
    students.forEach((student, index) => {
        student.attendance =
            document.getElementById("attendance" + index).value;
    });

    saveData();
    refreshAll();

    document.getElementById("attendanceMessage").textContent =
        "Attendance saved successfully!";
}

// STUDENT RANK
function displayRanks() {
    const container = document.getElementById("rankContent");
    if (!container) return;

    const rankedStudents = getStudentRanks();

    container.innerHTML = `
        <h3>Student Rank List</h3>

        <table>
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Name</th>
                    <th>Register Number</th>
                    <th>Average Marks</th>
                </tr>
            </thead>

            <tbody>
                ${rankedStudents.map((student, index) => `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${student.name}</td>
                        <td>${student.reg}</td>
                        <td>${getAverage(student).toFixed(1)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}

// REPORTS
function displayReports() {
    const container = document.getElementById("reportContent");
    if (!container) return;

    container.innerHTML = `
        <h3>Individual Student Reports</h3>

        ${getStudentRanks().map((student, index) => `
            <div class="student-report">
                <h3>${student.name}</h3>
                <p>Register Number: ${student.reg}</p>
                <p>Subject 1: ${student.marks[0] ?? 0}</p>
                <p>Subject 2: ${student.marks[1] ?? 0}</p>
                <p>Subject 3: ${student.marks[2] ?? 0}</p>
                <p>Subject 4: ${student.marks[3] ?? 0}</p>
                <p>Subject 5: ${student.marks[4] ?? 0}</p>
                <p>Average Marks: ${getAverage(student).toFixed(1)}</p>
                <p>Percentage: ${getAverage(student).toFixed(1)}%</p>
                <p>Attendance: ${student.attendance}</p>
                <p>Rank: ${index + 1}</p>
            </div>
        `).join("")}
    `;
}

// REFRESH ALL SECTIONS
function refreshAll() {
    displayDashboard();
    displayStudents();
    displayMarks();
    displayAttendance();
    displayRanks();
    displayReports();
}

// INITIALIZE APP
function initializeApp() {
    const loginPage = document.getElementById("loginPage");
    const dashboardPage = document.getElementById("dashboardPage");

    if (loginPage) loginPage.style.display = "flex";
    if (dashboardPage) dashboardPage.style.display = "none";

    refreshAll();
}

// LOGIN FORM CONNECTION
document.addEventListener("DOMContentLoaded", function () {
    initializeApp();

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", login);
    }
});
