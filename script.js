
/* =====================================
   SRI SRNM POLYTECHNIC COLLEGE
   COLLEGE MANAGEMENT SYSTEM
===================================== */

// LOGIN DETAILS
const USERNAME = "admin";
const PASSWORD = "admin123";

// DEFAULT STUDENTS
let students = JSON.parse(localStorage.getItem("students")) || [];

// SAVE DATA
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

// LOGIN
document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username === USERNAME && password === PASSWORD) {
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("dashboardPage").style.display = "block";
        showSection("dashboard");
        updateDashboard();
    } else {
        document.getElementById("loginMessage").textContent =
            "Invalid Username or Password!";
    }
});

// LOGOUT
function logout() {
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("loginPage").style.display = "block";
}

// SHOW SECTION
function showSection(sectionId) {
    document.querySelectorAll(".content-section").forEach(section => {
        section.hidden = true;
    });

    document.getElementById(sectionId).hidden = false;

    if (sectionId === "dashboard") updateDashboard();
    if (sectionId === "students") displayStudents();
    if (sectionId === "marks") displayMarks();
    if (sectionId === "attendance") displayAttendance();
    if (sectionId === "rank") displayRanks();
    if (sectionId === "reports") displayReports();
}

// CALCULATE TOTAL
function getTotal(student) {
    return student.marks.reduce((a, b) => a + b, 0);
}

// PERCENTAGE
function getPercentage(student) {
    return (getTotal(student) / (student.marks.length * 100)) * 100;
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
    return [...students].sort((a, b) =>
        getTotal(b) - getTotal(a)
    );
}

// DASHBOARD
function updateDashboard() {
    const present = students.filter(s => s.attendance === "Present").length;
    const absent = students.length - present;
    const top = getRankedStudents()[0];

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
            <h3>Top Rank Student</h3>
            <h2>${top ? top.name : "No Students"}</h2>
        </div>
    `;
}

// ADD STUDENT
function addStudent() {
    const name = document.getElementById("studentName").value.trim();
    const reg = document.getElementById("studentReg").value.trim();

    if (!name || !reg) {
        alert("Enter student name and register number");
        return;
    }

    if (students.some(s => s.reg === reg)) {
        alert("Register number already exists");
        return;
    }

    students.push({
        name: name,
        reg: reg,
        marks: [0, 0, 0, 0, 0],
        attendance: "Present"
    });

    saveData();

    document.getElementById("studentName").value = "";
    document.getElementById("studentReg").value = "";

    displayStudents();
    updateDashboard();
}

// STUDENT DETAILS
function displayStudents() {
    const container = document.getElementById("studentCards");

    container.innerHTML = `
        <div class="student-form">
            <h3>Add New Student</h3>
            <input id="studentName" placeholder="Student Name">
            <input id="studentReg" placeholder="Register Number">
            <button onclick="addStudent()">Add Student</button>
        </div>
    `;

    getRankedStudents().forEach((s, index) => {
        container.innerHTML += `
            <div class="card">
                <h3>${s.name}</h3>
                <p>Register No: ${s.reg}</p>
                <p>Total Marks: ${getTotal(s)}</p>
                <p>Percentage: ${getPercentage(s).toFixed(2)}%</p>
                <p>Grade: ${getGrade(getPercentage(s))}</p>
                <p>Rank: ${index + 1}</p>
                <p>Attendance: ${s.attendance}</p>
                <button onclick="deleteStudent('${s.reg}')">Delete</button>
            </div>
        `;
    });
}

// DELETE STUDENT
function deleteStudent(reg) {
    if (!confirm("Delete this student?")) return;

    students = students.filter(s => s.reg !== reg);
    saveData();
    displayStudents();
    updateDashboard();
}

// MARKS ENTRY
function displayMarks() {
    const container = document.getElementById("marksContent");

    container.innerHTML = students.map(s => `
        <div class="card">
            <h3>${s.name}</h3>
            <p>Register No: ${s.reg}</p>
            ${s.marks.map((mark, i) => `
                <label>Subject ${i + 1}</label>
                <input type="number" min="0" max="100"
                    id="mark-${s.reg}-${i}" value="${mark}">
            `).join("")}
            <button onclick="saveMarks('${s.reg}')">Save Marks</button>
        </div>
    `).join("") || "<p>No students added.</p>";
}

// SAVE MARKS
function saveMarks(reg) {
    const student = students.find(s => s.reg === reg);

    for (let i = 0; i < 5; i++) {
        const value = Number(document.getElementById(`mark-${reg}-${i}`).value);

        if (!Number.isInteger(value) || value < 0 || value > 100) {
            alert("Enter marks between 0 and 100");
            return;
        }

        student.marks[i] = value;
    }

    saveData();
    alert("Marks saved successfully!");
    displayMarks();
    updateDashboard();
}

// ATTENDANCE
function displayAttendance() {
    const container = document.getElementById("attendanceContent");

    container.innerHTML = students.map(s => `
        <div class="card">
            <h3>${s.name}</h3>
            <p>Register No: ${s.reg}</p>
            <select id="attendance-${s.reg}">
                <option value="Present" ${s.attendance === "Present" ? "selected" : ""}>Present</option>
                <option value="Absent" ${s.attendance === "Absent" ? "selected" : ""}>Absent</option>
            </select>
            <button onclick="saveAttendance('${s.reg}')">Save Attendance</button>
        </div>
    `).join("") || "<p>No students added.</p>";
}

// SAVE ATTENDANCE
function saveAttendance(reg) {
    const student = students.find(s => s.reg === reg);
    student.attendance = document.getElementById(`attendance-${reg}`).value;

    saveData();
    updateDashboard();
    alert("Attendance saved!");
}

// RANK LIST
function displayRanks() {
    const container = document.getElementById("rankContent");

    container.innerHTML = getRankedStudents().map((s, index) => `
        <div class="card">
            <h3>Rank ${index + 1}</h3>
            <p>${s.name}</p>
            <p>Register No: ${s.reg}</p>
            <p>Total Marks: ${getTotal(s)}</p>
            <p>Percentage: ${getPercentage(s).toFixed(2)}%</p>
        </div>
    `).join("") || "<p>No students available.</p>";
}

// STUDENT REPORTS
function displayReports() {
    const container = document.getElementById("reportContent");

    container.innerHTML = getRankedStudents().map((s, index) => `
        <div class="card">
            <h3>Student Report</h3>
            <p>Name: ${s.name}</p>
            <p>Register Number: ${s.reg}</p>
            <p>Subject 1: ${s.marks[0]}</p>
            <p>Subject 2: ${s.marks[1]}</p>
            <p>Subject 3: ${s.marks[2]}</p>
            <p>Subject 4: ${s.marks[3]}</p>
            <p>Subject 5: ${s.marks[4]}</p>
            <p>Total: ${getTotal(s)} / 500</p>
            <p>Percentage: ${getPercentage(s).toFixed(2)}%</p>
            <p>Grade: ${getGrade(getPercentage(s))}</p>
            <p>Rank: ${index + 1}</p>
            <p>Attendance: ${s.attendance}</p>
        </div>
    `).join("") || "<p>No reports available.</p>";
}
