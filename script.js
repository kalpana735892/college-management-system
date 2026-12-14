
/* ==========================================
   SRI SRNM POLYTECHNIC COLLEGE
   COLLEGE MANAGEMENT SYSTEM
========================================== */

// LOGIN DETAILS
const USERNAME = "kalpana";
const PASSWORD = "kalpana123";

// ==========================================
// PASSWORD EYE ICON
// ==========================================

function togglePassword() {
    const password = document.getElementById("password");

    password.type = password.type === "password" ? "text" : "password";
}

// ==========================================
// DEFAULT STUDENTS
// 3 SUBJECTS - 100 MARKS EACH
// ==========================================

const defaultStudents = [
    {
        name: "Kalpana S",
        reg: "25582663",
        department: "Computer Engineering",
        marks: [90, 90, 90],
        attendance: "Present"
    },
    {
        name: "Kalaiselvi G",
        reg: "25582662",
        department: "Computer Engineering",
        marks: [80, 80, 80],
        attendance: "Present"
    },
    {
        name: "Karthika P",
        reg: "25582665",
        department: "Computer Engineering",
        marks: [85, 85, 85],
        attendance: "Present"
    },
    {
        name: "Manimeghalai R",
        reg: "25582666",
        department: "Computer Engineering",
        marks: [80, 80, 80],
        attendance: "Present"
    }
];

// ==========================================
// LOAD STUDENT DATA
// ==========================================

let students = [];

try {
    const savedStudents = localStorage.getItem("srnmStudents");

    students = savedStudents
        ? JSON.parse(savedStudents)
        : defaultStudents;

    if (!Array.isArray(students)) {
        students = defaultStudents;
    }

    // Convert old 5-subject data into 3-subject data
    students = students.map(function(student) {
        return {
            ...student,
            marks: Array.isArray(student.marks)
                ? student.marks.slice(0, 3).map(Number)
                : [0, 0, 0],
            attendance: student.attendance || "Present"
        };
    });

} catch (error) {
    students = defaultStudents;
}

function saveData() {
    localStorage.setItem("srnmStudents", JSON.stringify(students));
}

// Save converted student data
saveData();

// ==========================================
// LOGIN
// ==========================================

function login(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username === USERNAME && password === PASSWORD) {
        document.getElementById("loginPage").style.display = "none";
        document.getElementById("dashboardPage").style.display = "block";

        document.getElementById("loginMessage").textContent = "";

        updateDashboard();
        displayStudentTable();
        displayRankTable();
        showSection("dashboard");

    } else {
        document.getElementById("loginMessage").textContent =
            "Invalid Username or Password";
    }
}

// ==========================================
// LOGOUT
// ==========================================

function logout() {
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";

    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
}

// ==========================================
// SHOW SECTION
// ==========================================

function showSection(sectionId) {
    const sections = document.querySelectorAll(".content-section");

    sections.forEach(function(section) {
        section.style.display = "none";
    });

    const selectedSection = document.getElementById(sectionId);

    if (selectedSection) {
        selectedSection.style.display = "block";
    }

    if (sectionId === "dashboard") {
        updateDashboard();
    }

    if (sectionId === "students") {
        displayStudentTable();
    }

    if (sectionId === "rank") {
        displayRankTable();
    }
}

// ==========================================
// STUDENT TOTAL, PERCENTAGE AND GRADE
// ==========================================

function getTotal(student) {
    return student.marks
        .slice(0, 3)
        .reduce(function(total, mark) {
            return total + Number(mark);
        }, 0);
}

function getPercentage(student) {
    return (getTotal(student) / 300) * 100;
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

// ==========================================
// STUDENT RANK
// ==========================================

function getStudentRanks() {
    return [...students].sort(function(a, b) {
        return getTotal(b) - getTotal(a);
    });
}

// ==========================================
// ADD STUDENT
// ==========================================

function addStudent() {
    const name = document.getElementById("name").value.trim();
    const reg = document.getElementById("reg").value.trim();
    const department = document.getElementById("department").value.trim();

    if (!name || !reg || !department) {
        alert("Please enter all student details");
        return;
    }

    const existingStudent = students.find(function(student) {
        return student.reg === reg;
    });

    if (existingStudent) {
        alert("Register Number already exists");
        return;
    }

    students.push({
        name: name,
        reg: reg,
        department: department,
        marks: [0, 0, 0],
        attendance: "Present"
    });

    saveData();

    document.getElementById("name").value = "";
    document.getElementById("reg").value = "";
    document.getElementById("department").value = "";

    displayStudentTable();
    updateDashboard();
    displayRankTable();

    alert("Student added successfully");
}

// ==========================================
// DISPLAY STUDENT TABLE
// ==========================================

function displayStudentTable() {
    const table = document.getElementById("studentTable");

    if (!table) return;

    table.innerHTML = "";

    students.forEach(function(student) {
        const row = document.createElement("tr");

        [student.name, student.reg, student.department].forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteStudent(student.reg);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        table.appendChild(row);
    });
}

// ==========================================
// DELETE STUDENT
// ==========================================

function deleteStudent(reg) {
    const confirmDelete = confirm("Do you want to delete this student?");

    if (!confirmDelete) return;

    students = students.filter(function(student) {
        return student.reg !== reg;
    });

    saveData();
    displayStudentTable();
    displayRankTable();
    updateDashboard();

    document.getElementById("studentResult").innerHTML = "";

    alert("Student deleted successfully");
}

// ==========================================
// FIND STUDENT
// ==========================================

function searchStudent() {
    const name = document.getElementById("searchName").value.trim().toLowerCase();
    const reg = document.getElementById("searchReg").value.trim();

    const result = document.getElementById("studentResult");

    if (!name || !reg) {
        result.textContent = "Enter both Student Name and Register Number";
        return;
    }

    const student = students.find(function(item) {
        return item.name.toLowerCase() === name && item.reg === reg;
    });

    if (!student) {
        result.textContent = "Student not found";
        return;
    }

    const rank = getStudentRanks().findIndex(function(item) {
        return item.reg === student.reg;
    }) + 1;

    result.innerHTML = `
        <div class="result-box">
            <h3>Student Details</h3>
            <p><b>Name:</b> ${escapeHTML(student.name)}</p>
            <p><b>Register Number:</b> ${escapeHTML(student.reg)}</p>
            <p><b>Department:</b> ${escapeHTML(student.department)}</p>
            <p><b>Subject 1:</b> ${student.marks[0]}</p>
            <p><b>Subject 2:</b> ${student.marks[1]}</p>
            <p><b>Subject 3:</b> ${student.marks[2]}</p>
            <p><b>Total Marks:</b> ${getTotal(student)} / 300</p>
            <p><b>Percentage:</b> ${getPercentage(student).toFixed(2)}%</p>
            <p><b>Grade:</b> ${getGrade(student)}</p>
            <p><b>Rank:</b> ${rank}</p>
            <p><b>Attendance:</b> ${escapeHTML(student.attendance)}</p>
        </div>
    `;
}

// ==========================================
// SAFE DISPLAY TEXT
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}

// ==========================================
// SAVE MARKS - ONLY 3 SUBJECTS
// ==========================================

function saveMarks() {
    const reg = document.getElementById("marksReg").value.trim();

    const marks = [
        "mark1", "mark2", "mark3"
    ].map(function(id) {
        return document.getElementById(id).value;
    });

    if (!reg || marks.some(function(mark) {
        return mark === "" || Number(mark) < 0 || Number(mark) > 100;
    })) {
        alert("Enter Register Number and all three marks (0 to 100)");
        return;
    }

    const student = students.find(function(item) {
        return item.reg === reg;
    });

    if (!student) {
        alert("Student not found");
        return;
    }

    student.marks = marks.map(Number);

    saveData();
    displayRankTable();
    updateDashboard();

    document.getElementById("marksResult").textContent =
        "Marks saved successfully. Total: " + getTotal(student) + " / 300";

    ["marksReg", "mark1", "mark2", "mark3"].forEach(function(id) {
        document.getElementById(id).value = "";
    });
}

// ==========================================
// SAVE ATTENDANCE
// ==========================================

function saveAttendance() {
    const reg = document.getElementById("attendanceReg").value.trim();
    const status = document.getElementById("attendanceStatus").value;

    const student = students.find(function(item) {
        return item.reg === reg;
    });

    if (!student) {
        alert("Student not found");
        return;
    }

    student.attendance = status;

    saveData();
    updateDashboard();

    document.getElementById("attendanceResult").textContent =
        student.name + " attendance saved as " + status;

    document.getElementById("attendanceReg").value = "";
}

// ==========================================
// UPDATE DASHBOARD
// ==========================================

function updateDashboard() {
    document.getElementById("totalStudents").textContent = students.length;

    const present = students.filter(function(student) {
        return student.attendance === "Present";
    }).length;

    const absent = students.filter(function(student) {
        return student.attendance === "Absent";
    }).length;

    document.getElementById("presentStudents").textContent = present;
    document.getElementById("absentStudents").textContent = absent;
}

// ==========================================
// DISPLAY RANK TABLE
// ==========================================

function displayRankTable() {
    const table = document.getElementById("rankTable");

    if (!table) return;

    table.innerHTML = "";

    getStudentRanks().forEach(function(student, index) {
        const row = document.createElement("tr");

        const values = [
            index + 1,
            student.name,
            student.reg,
            getTotal(student) + " / 300",
            getPercentage(student).toFixed(2) + "%",
            getGrade(student)
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}

// ==========================================
// GENERATE STUDENT REPORT
// ==========================================

function generateReport() {
    const reg = document.getElementById("reportReg").value.trim();
    const result = document.getElementById("reportResult");

    const student = students.find(function(item) {
        return item.reg === reg;
    });

    if (!student) {
        result.textContent = "Student not found";
        return;
    }

    const rank = getStudentRanks().findIndex(function(item) {
        return item.reg === student.reg;
    }) + 1;

    result.innerHTML = `
        <div class="result-box">
            <h3>Student Academic Report</h3>
            <p><b>Name:</b> ${escapeHTML(student.name)}</p>
            <p><b>Register Number:</b> ${escapeHTML(student.reg)}</p>
            <p><b>Department:</b> ${escapeHTML(student.department)}</p>
            <p><b>Subject 1:</b> ${student.marks[0]}</p>
            <p><b>Subject 2:</b> ${student.marks[1]}</p>
            <p><b>Subject 3:</b> ${student.marks[2]}</p>
            <p><b>Total:</b> ${getTotal(student)} / 300</p>
            <p><b>Percentage:</b> ${getPercentage(student).toFixed(2)}%</p>
            <p><b>Grade:</b> ${getGrade(student)}</p>
            <p><b>Rank:</b> ${rank}</p>
            <p><b>Attendance:</b> ${escapeHTML(student.attendance)}</p>
        </div>
    `;
}

// ==========================================
// INITIAL SAVE
// ==========================================

saveData();
