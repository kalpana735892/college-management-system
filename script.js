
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
    const savedStudents = JSON.parse(
        localStorage.getItem("students")
    );

    students = Array.isArray(savedStudents)
        ? savedStudents
        : [];
} catch (error) {
    students = [];
}

// NORMALIZE STUDENT DATA
students = students.map(student => ({
    name: String(student.name || ""),
    reg: String(student.reg || ""),
    marks: Array.isArray(student.marks)
        ? Array.from(
            { length: 5 },
            (_, i) => {
                const value = Number(student.marks[i] || 0);
                return Number.isFinite(value)
                    ? Math.max(0, Math.min(100, value))
                    : 0;
            }
        )
        : [0, 0, 0, 0, 0],
    attendance: student.attendance === "Absent"
        ? "Absent"
        : "Present"
}));

// ADD MISSING DEFAULT STUDENTS ONLY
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

// INITIAL SAVE
saveData();

// HTML SAFE TEXT
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// GET TOTAL MARKS
function getTotalMarks(student) {
    return student.marks.reduce(
        (total, mark) => total + Number(mark || 0),
        0
    );
}

// GET PERCENTAGE
function getPercentage(student) {
    return getTotalMarks(student) / 5;
}

// GET RANKED STUDENTS
function getStudentRanks() {
    const sorted = [...students].sort(
        (a, b) => getTotalMarks(b) - getTotalMarks(a)
    );

    let previousMarks = null;
    let currentRank = 0;

    return sorted.map((student, index) => {
        const total = getTotalMarks(student);

        if (total !== previousMarks) {
            currentRank = index + 1;
        }

        previousMarks = total;

        return {
            ...student,
            total,
            percentage: getPercentage(student),
            rank: currentRank
        };
    });
}

// LOGIN
function login(event) {
    if (event) event.preventDefault();

    const username = document.getElementById("username");
    const password = document.getElementById("password");
    const message = document.getElementById("loginMessage");

    if (
        username.value.trim() === USERNAME &&
        password.value === PASSWORD
    ) {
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
    document.getElementById("loginPage").style.display = "block";

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";

    const message = document.getElementById("loginMessage");

    if (message) {
        message.textContent = "";
    }
}

// SHOW SECTION
function showSection(sectionId) {
    const sections = [
        "dashboard",
        "students",
        "marks",
        "attendance",
        "rank",
        "reports"
    ];

    sections.forEach(id => {
        const section = document.getElementById(id);

        if (section) {
            section.style.display =
                id === sectionId ? "block" : "none";
            section.hidden = id !== sectionId;
        }
    });
}

// DASHBOARD
function updateDashboard() {
    const container = document.getElementById("dashboardCards");

    if (!container) return;

    const totalStudents = students.length;

    const presentStudents = students.filter(
        student => student.attendance === "Present"
    ).length;

    const absentStudents = students.filter(
        student => student.attendance === "Absent"
    ).length;

    const attendancePercentage = totalStudents > 0
        ? (presentStudents / totalStudents) * 100
        : 0;

    const ranked = getStudentRanks();
    const topStudent = ranked.length > 0
        ? ranked[0]
        : null;

    container.innerHTML = `
        <div class="dashboard-card">
            <h3>Total Students</h3>
            <h2>${totalStudents}</h2>
        </div>

        <div class="dashboard-card">
            <h3>Present Students</h3>
            <h2>${presentStudents}</h2>
        </div>

        <div class="dashboard-card">
            <h3>Absent Students</h3>
            <h2>${absentStudents}</h2>
        </div>

        <div class="dashboard-card">
            <h3>Attendance Percentage</h3>
            <h2>${attendancePercentage.toFixed(1)}%</h2>
        </div>

        <div class="dashboard-card">
            <h3>Top Rank Student</h3>
            <h2>
                ${topStudent
                    ? escapeHTML(topStudent.name)
                    : "No Students"}
            </h2>
        </div>
    `;
}

// STUDENT DETAILS
// FIND STUDENT AND ADD STUDENT ARE SEPARATE BOXES
function displayStudents() {
    const container = document.getElementById("studentCards");

    if (!container) return;

    container.innerHTML = `
        <div class="student-search-box">
            <h2>Find Student</h2>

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

            <button
                type="button"
                onclick="findStudent()"
            >
                Find Student
            </button>

            <p id="studentSearchMessage"></p>
        </div>

        <br>

        <div class="add-student-box">
            <h2>Add New Student</h2>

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

            <button
                type="button"
                onclick="addStudent()"
            >
                Add Student
            </button>
        </div>
    `;
}

// FIND STUDENT
// ONLY SHOW MESSAGE - NO STUDENT DETAILS CARD
function findStudent() {
    const name = document
        .getElementById("searchStudentName")
        .value.trim().toLowerCase();

    const reg = document
        .getElementById("searchStudentReg")
        .value.trim();

    const message = document.getElementById(
        "studentSearchMessage"
    );

    if (!name || !reg) {
        message.textContent =
            "Enter student name and register number.";
        return;
    }

    const student = students.find(item =>
        item.name.trim().toLowerCase() === name &&
        item.reg.trim() === reg
    );

    message.textContent = student
        ? "Student found!"
        : "Student not found!";
}

// ADD NEW STUDENT
function addStudent() {
    const nameInput = document.getElementById("newStudentName");
    const regInput = document.getElementById("newStudentReg");

    const name = nameInput.value.trim();
    const reg = regInput.value.trim();

    if (!name || !reg) {
        alert("Please enter student name and register number.");
        return;
    }

    const alreadyExists = students.some(
        student => student.reg === reg
    );

    if (alreadyExists) {
        alert("This register number already exists!");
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

    alert("Student added successfully!");
}

// DELETE STUDENT
function deleteStudent(reg) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    students = students.filter(
        student => student.reg !== reg
    );

    saveData();
    refreshAll();
}

// MARKS ENTRY
function displayMarks() {
    const container = document.getElementById("marksContent");

    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No students available.</p>";
        return;
    }

    container.innerHTML = students.map(student => {
        const safeReg = encodeURIComponent(student.reg);

        return `
            <div class="student-mark-card">
                <h3>${escapeHTML(student.name)}</h3>

                <p>
                    Register Number:
                    ${escapeHTML(student.reg)}
                </p>

                <div class="marks-inputs">
                    ${student.marks.map((mark, index) => `
                        <div>
                            <label>Subject ${index + 1}</label>

                            <input
                                type="number"
                                min="0"
                                max="100"
                                id="mark-${safeReg}-${index}"
                                value="${mark}"
                            >
                        </div>
                    `).join("")}
                </div>

                <p>
                    Total Marks:
                    <strong>${getTotalMarks(student)} / 500</strong>
                </p>

                <p>
                    Percentage:
                    <strong>${getPercentage(student).toFixed(1)}%</strong>
                </p>

                <button
                    type="button"
                    onclick="saveMarks('${safeReg}')"
                >
                    Save Marks
                </button>
            </div>
        `;
    }).join("");
}

// SAVE MARKS
function saveMarks(encodedReg) {
    const reg = decodeURIComponent(encodedReg);

    const student = students.find(
        item => item.reg === reg
    );

    if (!student) return;

    const newMarks = [];

    for (let i = 0; i < 5; i++) {
        const input = document.getElementById(
            `mark-${encodedReg}-${i}`
        );

        const value = Number(input.value);

        if (
            input.value.trim() === "" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            alert("Enter marks between 0 and 100.");
            return;
        }

        newMarks.push(value);
    }

    student.marks = newMarks;

    saveData();
    refreshAll();

    alert("Marks saved successfully!");
}

// ATTENDANCE
function displayAttendance() {
    const container = document.getElementById(
        "attendanceContent"
    );

    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = "<p>No students available.</p>";
        return;
    }

    container.innerHTML = students.map(student => {
        const safeReg = encodeURIComponent(student.reg);

        return `
            <div class="attendance-card">
                <h3>${escapeHTML(student.name)}</h3>

                <p>
                    Register Number:
                    ${escapeHTML(student.reg)}
                </p>

                <label>Attendance:</label>

                <select id="attendance-${safeReg}">
                    <option
                        value="Present"
                        ${student.attendance === "Present"
                            ? "selected"
                            : ""}
                    >
                        Present
                    </option>

                    <option
                        value="Absent"
                        ${student.attendance === "Absent"
                            ? "selected"
                            : ""}
                    >
                        Absent
                    </option>
                </select>

                <button
                    type="button"
                    onclick="saveAttendance('${safeReg}')"
                >
                    Save Attendance
                </button>
            </div>
        `;
    }).join("");
}

// SAVE ATTENDANCE
function saveAttendance(encodedReg) {
    const reg = decodeURIComponent(encodedReg);

    const student = students.find(
        item => item.reg === reg
    );

    if (!student) return;

    const select = document.getElementById(
        `attendance-${encodedReg}`
    );

    student.attendance = select.value;

    saveData();
    refreshAll();

    alert("Attendance saved successfully!");
}

// STUDENT RANK
function displayRanks() {
    const container = document.getElementById("rankContent");

    if (!container) return;

    const ranked = getStudentRanks();

    if (ranked.length === 0) {
        container.innerHTML = "<p>No students available.</p>";
        return;
    }

    container.innerHTML = `
        <h2>Student Rank List</h2>

        <table>
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Student Name</th>
                    <th>Register Number</th>
                    <th>Total Marks</th>
                    <th>Percentage</th>
                </tr>
            </thead>

            <tbody>
                ${ranked.map(student => `
                    <tr>
                        <td>${student.rank}</td>
                        <td>${escapeHTML(student.name)}</td>
                        <td>${escapeHTML(student.reg)}</td>
                        <td>${student.total} / 500</td>
                        <td>${student.percentage.toFixed(1)}%</td>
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

    if (students.length === 0) {
        container.innerHTML = "<p>No reports available.</p>";
        return;
    }

    const ranked = getStudentRanks();

    container.innerHTML = `
        <h2>Student Reports</h2>

        ${ranked.map(student => `
            <div class="student-report-card">
                <h3>${escapeHTML(student.name)}</h3>

                <p>
                    Register Number:
                    ${escapeHTML(student.reg)}
                </p>

                <p>
                    Total Marks:
                    ${student.total} / 500
                </p>

                <p>
                    Percentage:
                    ${student.percentage.toFixed(1)}%
                </p>

                <p>
                    Attendance:
                    ${escapeHTML(student.attendance)}
                </p>

                <p>
                    Rank:
                    ${student.rank}
                </p>

                <button
                    type="button"
                    onclick="deleteStudent('${escapeHTML(student.reg)}')"
                >
                    Delete Student
                </button>
            </div>
        `).join("")}
    `;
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

// INITIALIZE APP
function initializeApp() {
    saveData();
    refreshAll();
    showSection("dashboard");
}

// PAGE LOAD
document.addEventListener("DOMContentLoaded", function() {
    initializeApp();
});
