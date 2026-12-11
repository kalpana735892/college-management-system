
/* ==========================================
   SRI SRNM POLYTECHNIC COLLEGE
   STUDENT ACADEMIC MANAGEMENT SYSTEM
========================================== */

// LOGIN DETAILS
const USERNAME = "kalpana";
const PASSWORD = "kalpana@123";

// Replace CHANGE_ME with a temporary demo password.
// Do not use a personal password in a public repository.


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
        : [...defaultStudents];

} catch (error) {
    students = [...defaultStudents];
}


// NORMALIZE DATA
students = students.map(student => ({
    name: String(student.name || ""),
    reg: String(student.reg || ""),
    marks: Array.isArray(student.marks)
        ? student.marks.slice(0, 5).map(Number)
        : [0, 0, 0, 0, 0],
    attendance: student.attendance === "Absent"
        ? "Absent"
        : "Present"
}));


// ADD MISSING DEFAULT STUDENTS
defaultStudents.forEach(defaultStudent => {

    const exists = students.some(
        student => student.reg === defaultStudent.reg
    );

    if (!exists) {
        students.push({
            ...defaultStudent,
            marks: [...defaultStudent.marks]
        });
    }

});


// SAVE DATA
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


// ==========================================
// LOGIN
// ==========================================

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


// ==========================================
// LOGOUT
// ==========================================

function logout() {

    document.getElementById("dashboardPage").style.display = "none";

    document.getElementById("loginPage").style.display = "flex";

    document.getElementById("loginForm").reset();

    document.getElementById("loginMessage").textContent = "";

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

    const menuButtons = document.querySelectorAll(".menu-btn");

    const sectionNames = [
        "dashboard",
        "students",
        "marks",
        "attendance",
        "rank",
        "reports"
    ];

    const index = sectionNames.indexOf(sectionName);

    if (index >= 0 && menuButtons[index]) {
        menuButtons[index].classList.add("active");
    }

    refreshAll();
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

    const absent = total - present;

    const percentage = total > 0
        ? (present / total) * 100
        : 0;

    const topStudent = getStudentRanks()[0];

    // DASHBOARD CARDS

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

    `;


    // OVERVIEW DETAILS

    document.getElementById("totalUserCount").textContent = total;

    document.getElementById("overviewStudents").textContent = total;

    document.getElementById("overviewPresent").textContent = present;

    document.getElementById("overviewAbsent").textContent = absent;

    document.getElementById("overviewAttendance").textContent =
        percentage.toFixed(1) + "%";

    document.getElementById("overviewTopStudent").textContent =
        topStudent ? topStudent.name : "N/A";


    // USERS DONUT CHART

    const presentPercentage = total > 0
        ? (present / total) * 100
        : 0;

    const donut = document.querySelector(".donut-chart");

    if (donut) {

        donut.style.background = `
            conic-gradient(
                #4267df 0% ${presentPercentage}%,
                #244ba8 ${presentPercentage}% 100%
            )
        `;

    }


    // ATTENDANCE PROGRESS CIRCLE

    document.getElementById("progressPercentage").textContent =
        percentage.toFixed(1) + "%";

    const progress = document.querySelector(".progress-circle");

    if (progress) {

        progress.style.background = `
            conic-gradient(
                #52bd69 0% ${percentage}%,
                #e8edf4 ${percentage}% 100%
            )
        `;

    }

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

        message.textContent =
            "Please enter Name and Register Number.";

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

    const rank = getStudentRanks().findIndex(
        item => item.reg === student.reg
    ) + 1;

    result.innerHTML = `

        <div class="student-report">

            <h3>Student Academic Report</h3>

            <div class="student-info">

                <div>
                    <span>Student Name</span>
                    <strong>${escapeHTML(student.name)}</strong>
                </div>

                <div>
                    <span>Register Number</span>
                    <strong>${escapeHTML(student.reg)}</strong>
                </div>

                <div>
                    <span>Attendance</span>
                    <strong>${escapeHTML(student.attendance)}</strong>
                </div>

            </div>

            <h4>Subject Wise Marks</h4>

            <div class="student-table">

                <table>

                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Marks Obtained</th>
                            <th>Maximum Marks</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${student.marks.map((mark, index) => `

                            <tr>
                                <td>Subject ${index + 1}</td>
                                <td>${mark}</td>
                                <td>100</td>
                            </tr>

                        `).join("")}

                    </tbody>

                </table>

            </div>

            <div class="student-summary">

                <div>
                    <span>Total Marks</span>
                    <strong>${getTotal(student)} / 500</strong>
                </div>

                <div>
                    <span>Average Marks</span>
                    <strong>${getAverage(student).toFixed(1)}</strong>
                </div>

                <div>
                    <span>Percentage</span>
                    <strong>${getPercentage(student).toFixed(1)}%</strong>
                </div>

                <div>
                    <span>Grade</span>
                    <strong>${getGrade(student)}</strong>
                </div>

                <div>
                    <span>Student Rank</span>
                    <strong>${rank}</strong>
                </div>

            </div>

        </div>

    `;

}


// ==========================================
// ADD STUDENT
// ==========================================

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

    const exists = students.some(
        student => student.reg === reg
    );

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

    const updatedMessage = document.getElementById("addMessage");

    if (updatedMessage) {
        updatedMessage.textContent = "Student added successfully!";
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

        <label>Choose Student</label>

        <select id="marksStudent">

            ${students.map((student, index) => `

                <option value="${index}">
                    ${escapeHTML(student.name)} - ${escapeHTML(student.reg)}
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


// LOAD SELECTED MARKS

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

    const index = Number(
        document.getElementById("marksStudent").value
    );

    if (!students[index]) return;

    const marks = [];

    for (let i = 0; i < 5; i++) {

        const input = document.getElementById("mark" + i);

        const value = Number(input.value);

        if (
            input.value === "" ||
            value < 0 ||
            value > 100 ||
            !Number.isFinite(value)
        ) {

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


// ==========================================
// ATTENDANCE
// ==========================================

function displayAttendance() {

    const container = document.getElementById("attendanceContent");

    if (!container) return;

    container.innerHTML = `

        <h3>Student Attendance</h3>

        ${students.map((student, index) => `

            <div class="attendance-row">

                <span>
                    ${escapeHTML(student.name)} -
                    ${escapeHTML(student.reg)}
                </span>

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


// ==========================================
// STUDENT RANK
// ==========================================

function displayRanks() {

    const container = document.getElementById("rankContent");

    if (!container) return;

    const rankedStudents = getStudentRanks();

    container.innerHTML = `

        <h3>Student Rank List</h3>

        <div class="student-table">

            <table>

                <thead>

                    <tr>
                        <th>Rank</th>
                        <th>Name</th>
                        <th>Register Number</th>
                        <th>Total Marks</th>
                        <th>Average Marks</th>
                        <th>Percentage</th>
                    </tr>

                </thead>

                <tbody>

                    ${rankedStudents.map((student, index) => `

                        <tr>
                            <td>${index + 1}</td>
                            <td>${escapeHTML(student.name)}</td>
                            <td>${escapeHTML(student.reg)}</td>
                            <td>${getTotal(student)} / 500</td>
                            <td>${getAverage(student).toFixed(1)}</td>
                            <td>${getPercentage(student).toFixed(1)}%</td>
                        </tr>

                    `).join("")}

                </tbody>

            </table>

        </div>

    `;

}


// ==========================================
// REPORTS
// ==========================================

function displayReports() {

    const container = document.getElementById("reportContent");

    if (!container) return;

    container.innerHTML = `

        <h3>Individual Student Reports</h3>

        <div class="student-table">

            <table>

                <thead>

                    <tr>
                        <th>Rank</th>
                        <th>Name</th>
                        <th>Register Number</th>
                        <th>Total Marks</th>
                        <th>Percentage</th>
                        <th>Grade</th>
                        <th>Attendance</th>
                    </tr>

                </thead>

                <tbody>

                    ${getStudentRanks().map((student, index) => `

                        <tr>
                            <td>${index + 1}</td>
                            <td>${escapeHTML(student.name)}</td>
                            <td>${escapeHTML(student.reg)}</td>
                            <td>${getTotal(student)} / 500</td>
                            <td>${getPercentage(student).toFixed(1)}%</td>
                            <td>${getGrade(student)}</td>
                            <td>${escapeHTML(student.attendance)}</td>
                        </tr>

                    `).join("")}

                </tbody>

            </table>

        </div>

    `;

}


// ==========================================
// REFRESH ALL SECTIONS
// ==========================================

function refreshAll() {

    displayDashboard();

    displayStudents();

    displayMarks();

    displayAttendance();

    displayRanks();

    displayReports();

}


// ==========================================
// INITIALIZE APP
// ==========================================

function initializeApp() {

    const loginPage = document.getElementById("loginPage");

    const dashboardPage = document.getElementById("dashboardPage");

    if (loginPage) {
        loginPage.style.display = "flex";
    }

    if (dashboardPage) {
        dashboardPage.style.display = "none";
    }

    refreshAll();

}


// ==========================================
// START APP
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    initializeApp();

});
