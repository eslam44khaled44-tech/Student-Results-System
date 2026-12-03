const $ = id => document.getElementById(id);
let students = [], mercyResults = null, isArabic = false, lastMessage = null;

class Student {
    #grades;
    #attendance;

    constructor(id, name, grades, attendance) {
        if (!id || !name || [...grades, attendance].some(x => x === "" || !Number.isFinite(Number(x)) || x < 0 || x > 100))
            throw Error(isArabic ? "تأكدي من صحة البيانات." : "Please enter valid data.");
        this.id = id;
        this.name = name;
        this.#grades = grades.map(Number);
        this.#attendance = Number(attendance);
    }

    get grades() { return this.#grades; }
    get average() { return this.#grades.reduce((a,b) => a+b,0)/3; }
    get attendance() { return this.#attendance; }
    get grade() { return this.average>=90?"A":this.average>=80?"B":this.average>=70?"C":this.average>=60?"D":this.average>=50?"E":"F"; }
}

function message(key, type="error") {
    lastMessage = {key,type};
    const words = {
        success:["Student added successfully.","تمت إضافة الطالب بنجاح."],
        duplicate:["Student ID already exists.","رقم الطالب موجود بالفعل."],
        error:["Please check the entered data.","تأكدي من صحة البيانات."],
        mercy:["Mercy report generated successfully.","تم إنشاء تقرير لجنة الرأفة."]
    };
    $("messageBox").textContent = words[key][isArabic?1:0];
    $("messageBox").className = `alert-box ${type}`;
}

function displayStudents() {
    $("studentsTable").innerHTML = students.map(s => `
    <tr class="${s.average>=50?"valid-result":"error-result"}">
        <td data-label="${isArabic?"الكود":"ID"}">${s.id}</td>
        <td data-label="${isArabic?"الاسم":"Name"}">${safe(s.name)}</td>
        ${s.grades.map((g,i)=>`<td data-label="${isArabic?"المادة":"Subject"} ${i+1}">${g}</td>`).join("")}
        <td data-label="${isArabic?"المتوسط":"Average"}">${s.average.toFixed(1)}</td>
        <td data-label="${isArabic?"الحضور":"Attendance"}">${s.attendance}%</td>
        <td data-label="${isArabic?"التقدير":"Grade"}">${s.grade}</td>
    </tr>`).join("");

    $("totalStudents").textContent = students.length;
    $("classAverage").textContent = students.length ? (students.reduce((a,s)=>a+s.average,0)/students.length).toFixed(1)+"%" : "0%";
    $("reportTotal").textContent = students.length;
}

function safe(text) {
    return String(text).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

$("studentForm").onsubmit = e => {
    e.preventDefault();
    try {
        const s = new Student($("studentId").value.trim(),$("studentName").value.trim(),
            [$("grade1").value,$("grade2").value,$("grade3").value],$("attendance").value);

        if(students.some(x=>x.id===s.id)) return message("duplicate");
        students.push(s);
        $("studentForm").reset();
        mercyResults = null;
        $("mercyStudents").textContent = "0";
        $("reportMercy").textContent = "0";
        $("originalAverage").textContent = "0%";
        $("newAverage").textContent = "0%";
        $("mercyDetails").innerHTML = `<p data-en="Activate the committee to generate a report." data-ar="فعّلي لجنة الرأفة لإنشاء التقرير.">${isArabic?"فعّلي لجنة الرأفة لإنشاء التقرير.":"Activate the committee to generate a report."}</p>`;
        displayStudents();
        message("success","success");
    } catch(err) { message("error"); }
};

function renderMercy() {
    if(!mercyResults) return;
    const count = mercyResults.length;
    $("mercyStudents").textContent = $("reportMercy").textContent = count;
    $("reportTotal").textContent = students.length;

    $("originalAverage").textContent = count ? (mercyResults.reduce((a,s)=>a+s.old,0)/count).toFixed(1)+"%" : "0%";
    $("newAverage").textContent = count ? (mercyResults.reduce((a,s)=>a+s.new,0)/count).toFixed(1)+"%" : "0%";

    $("mercyDetails").innerHTML = count ? `
        <h5 class="mercy-title">${isArabic?"طلاب لجنة الرأفة":"Mercy Committee Students"}</h5>
        <div class="mercy-students-container">
        ${mercyResults.map(s=>`
            <div class="mercy-student">
                <div class="mercy-student-info">
                    <div class="mercy-student-icon"><i class="fa-solid fa-user-graduate"></i></div>
                    <div class="mercy-student-name">
                        <h6>${safe(s.name)}</h6>
                        <span>${isArabic?"رقم الطالب":"Student ID"}: ${s.id}</span>
                    </div>
                </div>
                <div class="mercy-grades">
                    <div class="grade-box original-grade">
                        <span class="grade-label">${isArabic?"الدرجة الأصلية":"Original Grade"}</span>
                        <strong>${s.old.toFixed(1)}</strong>
                    </div>
                    <div class="mercy-arrow"><i class="fa-solid fa-arrow-right"></i></div>
                    <div class="grade-box new-grade">
                        <span class="grade-label">${isArabic?"بعد الرأفة":"After Mercy"}</span>
                        <strong>${s.new.toFixed(1)}</strong>
                    </div>
                </div>
                <div class="mercy-badge"><i class="fa-solid fa-star"></i> ${isArabic?"تمت إضافة 5 درجات":"5 Marks Added"}</div>
            </div>`).join("")}
        </div>` :
        `<div class="mercy-empty"><i class="fa-solid fa-circle-info"></i><h5>${isArabic?"لا يوجد طلاب مستحقون للرأفة":"No Eligible Students"}</h5><p>${isArabic?"لا يوجد طلاب متوسطهم بين 40 و49.":"No students have an average between 40 and 49."}</p></div>`;
}

$("mercyBtn").onclick = () => {
    mercyResults = students.filter(s=>s.average>=40 && s.average<50)
        .map(s=>({id:s.id,name:s.name,old:s.average,new:Math.min(100,s.average+5)}));
    renderMercy();
    message("mercy","success");
};

$("langBtn").onclick = () => {
    isArabic = !isArabic;
    document.documentElement.lang = isArabic?"ar":"en";
    document.documentElement.dir = isArabic?"rtl":"ltr";
    document.querySelectorAll("[data-en]").forEach(e=>e.textContent=e.dataset[isArabic?"ar":"en"]);
    $("langBtn").textContent = isArabic?"English":"العربية";
    displayStudents();
    renderMercy();
    if(lastMessage) message(lastMessage.key,lastMessage.type);
};