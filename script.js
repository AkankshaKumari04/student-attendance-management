
// Get HTML elements
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");

const totalStudents = document.getElementById("totalStudents");
const presentToday = document.getElementById("presentToday");
const absentToday = document.getElementById("absentToday");

// Today's date
function getToday() {
    return new Date().toISOString().split("T")[0];
}

// Load saved students from browser storage
let students = JSON.parse(
    localStorage.getItem("students")
) || [];

// Save students
function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Prevent HTML injection in student details
function safeText(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Add a new student
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const id = document.getElementById("studentId").value.trim();
    const course = document.getElementById("studentCourse").value.trim();

    if (!name || !id || !course) {
        alert("Please fill all fields!");
        return;
    }

    // Check duplicate student ID
    if (students.some(student => student.id.toLowerCase() === id.toLowerCase())) {
        alert("This Student ID already exists!");
        return;
    }

    const student = {
        name: name,
        id: id,
        course: course,
        attendance: {}
    };

    students.push(student);

    saveStudents();
    displayStudents();

    studentForm.reset();

    alert("Student added successfully!");
});

// Calculate attendance percentage
function calculatePercentage(student) {
    const records = Object.values(student.attendance);

    if (records.length === 0) {
        return 0;
    }

    const presentCount = records.filter(status => status === "Present").length;

    return Math.round((presentCount / records.length) * 100);
}

// Display all students
function displayStudents() {

    studentTable.innerHTML = "";

    students.forEach((student, index) => {

        const todayStatus = student.attendance[getToday()] || "Not Marked";

        const row = `
            <tr>
                <td>${safeText(student.id)}</td>
                <td>${safeText(student.name)}</td>
                <td>${safeText(student.course)}</td>
                <td>${calculatePercentage(student)}%</td>
                <td>
                    <button data-action="present" data-index="${index}">
                        Present
                    </button>

                    <button data-action="absent" data-index="${index}">
                        Absent
                    </button>

                    <p>${safeText(todayStatus)}</p>
                </td>
                <td>
                    <button data-action="delete" data-index="${index}">
                        Delete
                    </button>
                </td>
            </tr>
        `;

        studentTable.innerHTML += row;
    });

    updateDashboard();
}

// Handle attendance and delete buttons
studentTable.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const index = Number(button.dataset.index);
    const action = button.dataset.action;

    if (!Number.isInteger(index) || !students[index]) return;

    if (action === "present") {
        students[index].attendance[getToday()] = "Present";
    }

    else if (action === "absent") {
        students[index].attendance[getToday()] = "Absent";
    }

    else if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) return;

        students.splice(index, 1);
    }

    saveStudents();
    displayStudents();
});

// Update dashboard numbers
function updateDashboard() {

    const today = getToday();

    const presentCount = students.filter(
        student => student.attendance[today] === "Present"
    ).length;

    const absentCount = students.filter(
        student => student.attendance[today] === "Absent"
    ).length;

    totalStudents.textContent = students.length;
    presentToday.textContent = presentCount;
    absentToday.textContent = absentCount;
}

// Display saved students when page opens
displayStudents();
