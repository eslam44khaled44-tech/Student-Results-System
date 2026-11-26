// ===== Student Class =====

class Student {

    #grades;
    #attendance;

    constructor(id, name, grades, attendance) {
        this.id = id;
        this.name = name;
        this.grades = grades;
        this.attendance = attendance;
    }

    // Validate Grades
    set grades(value) {

        if (
            !Array.isArray(value) ||
            value.length !== 3 ||
            !value.every(grade =>
                grade !== "" &&
                Number.isFinite(grade) &&
                grade >= 0 &&
                grade <= 100
            )
        ) {
            throw new Error("All grades must be between 0 and 100.");
        }

        this.#grades = value;
    }

    get grades() {
        return this.#grades;
    }

    // Validate Attendance
    set attendance(value) {

        if (
            value === "" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
        ) {
            throw new Error("Attendance must be between 0 and 100.");
        }

        this.#attendance = value;
    }

    get attendance() {
        return this.#attendance;
    }

    // Calculate Average
    getAverage() {
        return this.#grades.reduce(
            (total, grade) => total + grade, 0
        ) / 3;
    }

    // Calculate Letter Grade
    getLetterGrade() {

        let average = this.getAverage();

        if (average >= 90) return "A";
        else if (average >= 80) return "B";
        else if (average >= 70) return "C";
        else if (average >= 60) return "D";
        else if (average >= 50) return "E";
        else return "F";
    }
}


// ===== DOM Elements =====

const studentForm = document.getElementById("studentForm");
const messageBox = document.getElementById("messageBox");
const studentsTable = document.getElementById("studentsTable");

const studentId = document.getElementById("studentId");
const studentName = document.getElementById("studentName");

const grade1 = document.getElementById("grade1");
const grade2 = document.getElementById("grade2");
const grade3 = document.getElementById("grade3");

const attendance = document.getElementById("attendance");

const mercyBtn = document.getElementById("mercyBtn");


// ===== Students Array =====

let studentsList = [];


// ===== Show Messages =====

function showMessage(message, type) {

    messageBox.textContent = message;
    messageBox.className = "alert-box " + type;

}


// ===== Add Student =====

studentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    try {

        const id = studentId.value.trim();
        const name = studentName.value.trim();

        const grades = [
            Number(grade1.value),
            Number(grade2.value),
            Number(grade3.value)
        ];

        const attendanceValue = Number(attendance.value);

        // Check Empty Fields

        if (
            id === "" ||
            name === "" ||
            grade1.value === "" ||
            grade2.value === "" ||
            grade3.value === "" ||
            attendance.value === ""
        ) {
            throw new Error("Please fill in all fields.");
        }

        // Check Duplicate ID

        if (studentsList.some(student => student.id === id)) {
            throw new Error("This Student ID already exists.");
        }

        // Create Student Object

        const student = new Student(
            id,
            name,
            grades,
            attendanceValue
        );

        // Add Student

        studentsList.push(student);

        // Display Students

        displayStudents();

        // Show Success Message

        showMessage("Student added successfully!", "success");

        // Reset Form

        studentForm.reset();

    }

    catch(error) {

        showMessage(error.message, "error");

    }

});


// ===== Display Students =====

function displayStudents() {

    studentsTable.innerHTML = "";

    studentsList.forEach(function(student) {

        const average = student.getAverage();
        const letterGrade = student.getLetterGrade();

        // Determine Student Status

        let rowClass = "valid-result";

        if (average >= 40 && average <= 49) {
            rowClass = "mercy-result";
        }

        // Create Table Row

        const row = document.createElement("tr");

        row.className = rowClass;

        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.grades[0]}</td>
            <td>${student.grades[1]}</td>
            <td>${student.grades[2]}</td>
            <td>${average.toFixed(2)}</td>
            <td>${student.attendance}%</td>
            <td>${letterGrade}</td>
        `;

        studentsTable.appendChild(row);

    });

    // Update Statistics Once

    updateStatistics();

}


// ===== Mercy Committee =====

mercyBtn.addEventListener("click", function() {

    if (studentsList.length === 0) {
        showMessage("Please add students first!", "error");
        return;
    }

    // Filter Eligible Students

    const mercyStudents = studentsList.filter(function(student) {

        return student.getAverage() >= 40 &&
               student.getAverage() <= 49;

    });


    // Calculate New Results

    const updatedResults = mercyStudents.map(function(student) {

        return {
            id: student.id,
            name: student.name,
            oldAverage: student.getAverage(),
            newAverage: student.getAverage() + 5
        };

    });


    // Calculate Original Class Average

    const originalAverage = studentsList.reduce(function(total, student) {

        return total + student.getAverage();

    }, 0) / studentsList.length;


    // Calculate New Class Average

    const originalTotal = studentsList.reduce(function(total, student) {

        return total + student.getAverage();

    }, 0);

    const newAverage =
        (originalTotal + mercyStudents.length * 5) /
        studentsList.length;


    // Update Report Statistics

    document.getElementById("reportTotal").textContent =
        studentsList.length;

    document.getElementById("reportMercy").textContent =
        mercyStudents.length;

    document.getElementById("originalAverage").textContent =
        originalAverage.toFixed(2) + "%";

    document.getElementById("newAverage").textContent =
        newAverage.toFixed(2) + "%";


    // Update Main Statistics

    updateStatistics(newAverage);


    // Display Mercy Details

    const mercyDetails = document.getElementById("mercyDetails");

    if (updatedResults.length === 0) {

        mercyDetails.innerHTML = `
            <div class="mercy-empty">
                <i class="fa-solid fa-circle-info"></i>
                <h5>Mercy Committee Results</h5>
                <p>No students are eligible for mercy marks.</p>
            </div>
        `;

    }

    else {

        mercyDetails.innerHTML = `

            <h5 class="mercy-title">
                <i class="fa-solid fa-star"></i>
                Mercy Committee Results
            </h5>

            <div class="mercy-students-container">

                ${updatedResults.map(student => `

                    <div class="mercy-student">

                        <div class="mercy-student-info">

                            <div class="mercy-student-icon">
                                <i class="fa-solid fa-user-graduate"></i>
                            </div>

                            <div class="mercy-student-name">

                                <h6>${student.name}</h6>

                                <span>
                                    <i class="fa-solid fa-id-card"></i>
                                    Student ID: ${student.id}
                                </span>

                            </div>

                        </div>


                        <div class="mercy-grades">

                            <div class="grade-box original-grade">

                                <span class="grade-label">
                                    Original Grade
                                </span>

                                <strong>
                                    ${student.oldAverage.toFixed(2)}
                                </strong>

                                <small>Before Mercy</small>

                            </div>


                            <div class="mercy-arrow">

                                <i class="fa-solid fa-arrow-right"></i>

                            </div>


                            <div class="grade-box new-grade">

                                <span class="grade-label">
                                    New Grade
                                </span>

                                <strong>
                                    ${student.newAverage.toFixed(2)}
                                </strong>

                                <small>After Mercy</small>

                            </div>

                        </div>


                        <div class="mercy-badge">
                            <i class="fa-solid fa-plus"></i>
                            5 Marks Added
                        </div>

                    </div>

                `).join("")}

            </div>

        `;

    }


    showMessage("Final report generated successfully!", "success");

});


// ===== Update Statistics =====

function updateStatistics(updatedAverage = null) {

    document.getElementById("totalStudents").textContent =
        studentsList.length;

    const originalAverage = studentsList.length

        ? studentsList.reduce((total, student) =>
            total + student.getAverage(), 0) / studentsList.length

        : 0;


    const average = updatedAverage !== null
        ? updatedAverage
        : originalAverage;


    document.getElementById("classAverage").textContent =
        average.toFixed(2) + "%";


    const mercyCount = studentsList.filter(student =>

        student.getAverage() >= 40 &&
        student.getAverage() <= 49

    ).length;


    document.getElementById("mercyStudents").textContent =
        mercyCount;

}