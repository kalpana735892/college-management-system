
/* ==========================================
   SRI SRNM POLYTECHNIC COLLEGE
   COLLEGE MANAGEMENT SYSTEM
========================================== */

// LOGIN DETAILS
const USERNAME = "Admin";
const PASSWORD = "admin123";


// ==========================================
// DEFAULT STUDENTS
// ==========================================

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


// ==========================================
// LOAD SAVED STUDENTS
// ==========================================

let students = [];

try {
    const savedStudents = JSON.parse(
        localStorage.getItem("students")
    );

    students = Array.isArray(savedStudents)
        ? savedStudents
        : defaultStudents.map(student => ({
            ...student,
            marks: [...student.marks]
        }));

} catch (error) {
    students = defaultStudents.map(student => ({
        ...student,
        marks: [...student.marks]
    }));
}


// NORMALIZE STUDENT DATA

students = students.map(student => ({
    name: String(student.name || ""),
    reg: String(student.reg || ""),
    marks: Array.isArray(student.marks)
        ? Array.from({ length: 5 }, (_, i) =>
            Number(student.marks[i] || 0)
        )
        : [0, 0, 0, 0, 0],
    attendance: student.attendance === "Absent"
        ? "Absent"
        : "Present"
}));


function saveData() {
    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );
}

saveData();


// ==========================================
// HELPER FUNCTIONS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


function getTotal(student) {
    return student.marks.reduce(
        (sum, mark) => sum + Number(mark || 0),
        0
    );
}


function getAverage(student) {
    return getTotal(student) / 5;
}


function getPercentage(student) {
    return (getTotal(student) / 500) * 100;
}


function getGrade(student) {
    const percentage = getPercentage(student);

    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";

    return "F";
}


function getStudentRanks() {
    return [...students].sort(
        (a, b) => getAverage(b) - getAverage(a)
    );
}


function getRank(student) {
    const rankedStudents = getStudentRanks();

    return rankedStudents.findIndex(
        item => item.reg === student.reg
    ) + 1;
}


// ==========================================
// HOME PAGE AND LOGIN NAVIGATION
// ==========================================

function showHome() {
    document.getElementById("homePage").style.display = "block";
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("dashboardPage").style.display = "none";

    window.scrollTo(0, 0);
}


function showLogin() {
    document.getElementById("homePage").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";
    document.getElementById("dashboardPage").style.display = "none";

    document.getElementById("loginMessage").textContent = "";

    window.scrollTo(0, 0);
}


function togglePassword() {
    const password = document.getElementById("password");

    if (password.type === "password") {
        password.type = "text";
    } else {
        password.type = "password";
    }
}


// ==========================================
// LOGIN
// ==========================================

function login(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const message = document.getElementById("loginMessage");

    if (username === USERNAME && password === PASSWORD) {

        document.getElementById("homePage").style.display = "none";
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("dashboardPage").style.display = "block";

        message.textContent = "";

        refreshAll();
        showSection("dashboard");

        window.scrollTo(0, 0);

    } else {
        message.textContent = "Invalid Username or Password!";
    }
}


// ==========================================
// LOGOUT
// ==========================================

function logout() {
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("homePage").style.display = "block";
    document.getElementById("loginPage").style.display = "none";

    document.getElementById("loginForm").reset();
    document.getElementById("loginMessage").textContent = "";

    window.scrollTo(0, 0);
}


// ==========================================
// SHOW SECTION
// ==========================================

function showSection(sectionName) {

    document.querySelectorAll(".content-section").forEach(section => {
        section.hidden = true;
    });

    const selectedSection = document.getElementById(sectionName);

    if (selectedSection) {
        selectedSection.hidden = false;
    }

    document.querySelectorAll(".menu-btn").forEach(button => {
        button.classList.remove("active");
    });

    const sectionNames = [
        "dashboard",
        "students",
        "marks",
        "attendance",
        "rank",
        "reports"
    ];

    const index = sectionNames.indexOf(sectionName);
    const menuButtons = document.querySelectorAll(".menu-btn");

    if (index >= 0 && menuButtons[index]) {
        menuButtons[index].classList.add("active");
    }

    refreshAll();
}


// ==========================================
// REFRESH ALL SECTIONS
// ==========================================

function refreshAll() {
    displayDashboard();
    displayStudents();
    displayMarks();
    displayAttendance();
    displayRank();
    displayReports();
}


// ==========================================
// DASHBOARD
// ==========================================

function displayDashboard() {

    const container = document.getElementById("dashboardCards");

    if (!container) return;

    const total = students.length;

    const present = students.filter(
        student => student.attendance === "Present"
    ).length;

    const absent = students.filter(
        student => student.attendance === "Absent"
    ).length;

    const percentage = total > 0
        ? (present / total) * 100
        : 0;

    const topStudent = getStudentRanks()[0];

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
            <h2>${percentage.toFixed(1)}%</h2>
        </div>

        <div class="stat-card">
            <h3>Top Rank Student</h3>
            <h2>${topStudent ? escapeHTML(topStudent.name) : "-"}</h2>
        </div>
    `;
}


// ==========================================
// STUDENT DETAILS
// ==========================================

function displayStudents() {

    const container = document.getElementById("studentCards");

    if (!container) return;

    container.innerHTML = `
        <div class="student-details-layout">

            <div class="student-panel">

                <h3>🔍 Find Student</h3>

                <p>Search using Name and Register Number</p>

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


            <div class="student-panel">

                <h3>➕ Add New Student</h3>

                <p>Enter new student information</p>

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

        </div>

        <div id="studentResult" class="student-result"></div>
    `;
}


// ==========================================
// FIND STUDENT
// ==========================================

function findStudent() {

    const name = document.getElementById("findStudentName")
        .value.trim().toLowerCase();

    const reg = document.getElementById("findStudentReg")
        .value.trim();

    const message = document.getElementById("findMessage");
    const result = document.getElementById("studentResult");

    result.innerHTML = "";

    if (!name || !reg) {
        message.textContent = "Please enter Name and Register Number.";
        return;
    }

    const student = students.find(item =>
        item.name.toLowerCase() === name &&
        item.reg === reg
    );

    if (!student) {
        message.textContent = "Student not found!";
        return;
    }

    message.textContent = "Student found successfully!";

    result.innerHTML = `
        <h3>Student Result</h3>

        <table>
            <tr>
                <th>Student Name</th>
                <td>${escapeHTML(student.name)}</td>
            </tr>

            <tr>
                <th>Register Number</th>
                <td>${escapeHTML(student.reg)}</td>
            </tr>

            <tr>
                <th>Total Marks</th>
                <td>${getTotal(student)} / 500</td>
            </tr>

            <tr>
                <th>Average</th>
                <td>${getAverage(student).toFixed(2)}</td>
            </tr>

            <tr>
                <th>Percentage</th>
                <td>${getPercentage(student).toFixed(2)}%</td>
            </tr>

            <tr>
                <th>Grade</th>
                <td>${getGrade(student)}</td>
            </tr>

            <tr>
                <th>Rank</th>
                <td>${getRank(student)}</td>
            </tr>

            <tr>
                <th>Attendance</th>
                <td>${escapeHTML(student.attendance)}</td>
            </tr>
        </table>
    `;
}


// ==========================================
// ADD NEW STUDENT
// ==========================================

function addStudent() {

    const name = document.getElementById("newStudentName")
        .value.trim();

    const reg = document.getElementById("newStudentReg")
        .value.trim();

    const message = document.getElementById("addMessage");

    if (!name || !reg) {
        message.textContent = "Please enter Student Name and Register Number.";
        return;
    }

    const alreadyExists = students.some(
        student => student.reg === reg
    );

    if (alreadyExists) {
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

    const newMessage = document.getElementById("addMessage");

    if (newMessage) {
        newMessage.textContent = "Student added successfully!";
    }
}


// ==========================================
// MARKS ENTRY
// ==========================================

function displayMarks() {

    const container = document.getElementById("marksContent");

    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No students available.</p>";
        return;
    }

    container.innerHTML = `
        <h3>Enter Student Marks</h3>

        <label>Select Student:</label>

        <select id="marksStudent">
            ${students.map((student, index) => `
                <option value="${index}">
                    ${escapeHTML(student.name)} - ${escapeHTML(student.reg)}
                </option>
            `).join("")}
        </select>

        <div class="marks-inputs">

            <label>Subject 1</label>
            <input type="number" id="mark0" min="0" max="100">

            <label>Subject 2</label>
            <input type="number" id="mark1" min="0" max="100">

            <label>Subject 3</label>
            <input type="number" id="mark2" min="0" max="100">

            <label>Subject 4</label>
            <input type="number" id="mark3" min="0" max="100">

            <label>Subject 5</label>
            <input type="number" id="mark4" min="0" max="100">

        </div>

        <button type="button" onclick="saveMarks()">
            Save Marks
        </button>

        <p id="marksMessage"></p>
    `;

    const select = document.getElementById("marksStudent");

    select.addEventListener("change", loadSelectedMarks);

    loadSelectedMarks();
}


function loadSelectedMarks() {

    const select = document.getElementById("marksStudent");

    if (!select || students.length === 0) return;

    const student = students[Number(select.value)];

    if (!student) return;

    for (let i = 0; i < 5; i++) {
        document.getElementById("mark" + i).value = student.marks[i];
    }

    document.getElementById("marksMessage").textContent = "";
}


function saveMarks() {

    const select = document.getElementById("marksStudent");

    if (!select || students.length === 0) return;

    const student = students[Number(select.value)];

    const marks = [];

    for (let i = 0; i < 5; i++) {

        const input = document.getElementById("mark" + i);
        const value = input.value.trim();

        if (value === "" || Number(value) < 0 || Number(value) > 100) {
            document.getElementById("marksMessage").textContent =
                "Enter marks between 0 and 100 for all subjects.";
            return;
        }

        marks.push(Number(value));
    }

    student.marks = marks;

    saveData();
    refreshAll();

    const message = document.getElementById("marksMessage");

    if (message) {
        message.textContent = "Marks saved successfully!";
    }
}


// ==========================================
// ATTENDANCE
// ==========================================

function displayAttendance() {

    const container = document.getElementById("attendanceContent");

    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No students available.</p>";
        return;
    }

    container.innerHTML = `
        <h3>Update Student Attendance</h3>

        <div class="attendance-list">

            ${students.map((student, index) => `
                <div class="attendance-row">

                    <label>
                        ${escapeHTML(student.name)}
                        (${escapeHTML(student.reg)})
                    </label>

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

        </div>

        <button type="button" onclick="saveAttendance()">
            Save Attendance
        </button>

        <p id="attendanceMessage"></p>
    `;
}


function saveAttendance() {

    students.forEach((student, index) => {

        const select = document.getElementById("attendance" + index);

        if (select) {
            student.attendance = select.value;
        }
    });

    saveData();
    refreshAll();

    const message = document.getElementById("attendanceMessage");

    if (message) {
        message.textContent = "Attendance saved successfully!";
    }
}


// ==========================================
// STUDENT RANK
// ==========================================

function displayRank() {

    const container = document.getElementById("rankContent");

    if (!container) return;

    const rankedStudents = getStudentRanks();

    if (rankedStudents.length === 0) {
        container.innerHTML = "<p>No students available.</p>";
        return;
    }

    container.innerHTML = `
        <h3>Student Ranking</h3>

        <table>
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Name</th>
                    <th>Register Number</th>
                    <th>Total Marks</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                </tr>
            </thead>

            <tbody>
                ${rankedStudents.map((student, index) => `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${escapeHTML(student.name)}</td>
                        <td>${escapeHTML(student.reg)}</td>
                        <td>${getTotal(student)} / 500</td>
                        <td>${getPercentage(student).toFixed(2)}%</td>
                        <td>${getGrade(student)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}


// ==========================================
// STUDENT REPORTS
// ==========================================

function displayReports() {

    const container = document.getElementById("reportContent");

    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No student reports available.</p>";
        return;
    }

    container.innerHTML = `
        <h3>Student Performance Reports</h3>

        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Register Number</th>
                    <th>Total Marks</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th>Attendance</th>
                </tr>
            </thead>

            <tbody>
                ${students.map(student => `
                    <tr>
                        <td>${escapeHTML(student.name)}</td>
                        <td>${escapeHTML(student.reg)}</td>
                        <td>${getTotal(student)} / 500</td>
                        <td>${getPercentage(student).toFixed(2)}%</td>
                        <td>${getGrade(student)}</td>
                        <td>${escapeHTML(student.attendance)}</td>
                    </tr>
                `).join("")}
            </tbody>
        </table>
    `;
}


// ==========================================
// INITIALIZE WEBSITE
// ==========================================

function initializeApp() {

    document.getElementById("homePage").style.display = "block";
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("dashboardPage").style.display = "none";

    refreshAll();
}


document.addEventListener("DOMContentLoaded", initializeApp);
