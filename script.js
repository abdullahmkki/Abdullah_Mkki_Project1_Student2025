// متغيرات عامة
let students = [];
let absences = [];
let savedDays = [];
let savedAbsences = [];
let studentNames = [];
let studentInfoList = [];
let editingIndex = null;

// تحميل البيانات عند بدء التطبيق
document.addEventListener('DOMContentLoaded', function() {
    loadAllData();
    setCurrentDate();
    initializeEventListeners();
    updateAllDropdowns();
});

// تعيين التاريخ الحالي
function setCurrentDate() {
    const today = new Date();
    const formattedDate = today.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    });
    document.getElementById('currentDate').textContent = formattedDate;
    
    // تعيين التاريخ في حقول التاريخ
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const todayISO = today.toISOString().split('T')[0];
    dateInputs.forEach(input => {
        if (!input.value) {
            input.value = todayISO;
        }
    });
}

// تحميل جميع البيانات من localStorage
function loadAllData() {
    students = JSON.parse(localStorage.getItem('students')) || [];
    absences = JSON.parse(localStorage.getItem('absences')) || [];
    savedDays = JSON.parse(localStorage.getItem('savedDays')) || [];
    savedAbsences = JSON.parse(localStorage.getItem('savedAbsences')) || [];
    studentNames = JSON.parse(localStorage.getItem('studentNames')) || [];
    studentInfoList = JSON.parse(localStorage.getItem('studentInfoList')) || [];
    
    updateAllTables();
    updateAllDropdowns();
}

// حفظ البيانات في localStorage
function saveToLocalStorage() {
    localStorage.setItem('students', JSON.stringify(students));
    localStorage.setItem('absences', JSON.stringify(absences));
    localStorage.setItem('savedDays', JSON.stringify(savedDays));
    localStorage.setItem('savedAbsences', JSON.stringify(savedAbsences));
    localStorage.setItem('studentNames', JSON.stringify(studentNames));
    localStorage.setItem('studentInfoList', JSON.stringify(studentInfoList));
}

// تهيئة مستمعي الأحداث
function initializeEventListeners() {
    // نموذج التسميع
    document.getElementById('reciteForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addStudent();
    });
    
    // نموذج الغياب
    document.getElementById('absenceForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addAbsence();
    });
    
    // نموذج معلومات الطالب
    document.getElementById('studentInfoForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveStudentInfo();
    });
}

// إدارة أسماء الطلاب
function addNewStudent() {
    const newName = document.getElementById('newStudentName').value.trim();
    if (!newName) {
        showAlert('يرجى إدخال اسم الطالب', 'danger');
        return;
    }
    
    if (studentNames.includes(newName)) {
        showAlert('هذا الاسم موجود مسبقاً', 'warning');
        return;
    }
    
    studentNames.push(newName);
    updateStudentDropdowns();
    updateCompetitionDropdown(); // تحديث قائمة المسابقة أيضاً
    document.getElementById('newStudentName').value = '';
    saveToLocalStorage();
    showAlert('تم إضافة الطالب بنجاح', 'success');
}

function removeSelectedStudent() {
    const selectedName = document.getElementById('studentToDelete').value;
    if (!selectedName) {
        showAlert('يرجى اختيار طالب للحذف', 'warning');
        return;
    }
    
    if (confirm(`هل تريد حذف ${selectedName} من القائمة؟`)) {
        studentNames = studentNames.filter(name => name !== selectedName);
        updateStudentDropdowns();
        updateCompetitionDropdown(); // تحديث قائمة المسابقة أيضاً
        saveToLocalStorage();
        showAlert('تم حذف الطالب بنجاح', 'success');
    }
}

function updateStudentDropdowns() {
    const dropdowns = ['studentName', 'studentToDelete', 'competitionStudent'];
    dropdowns.forEach(id => {
        const select = document.getElementById(id);
        if (select) {
            const currentValue = select.value;
            let defaultOption = '';
            
            if (id === 'studentName') {
                defaultOption = '<option value="">اختر الطالب</option>';
            } else if (id === 'studentToDelete') {
                defaultOption = '<option value="">اختر طالب للحذف</option>';
            } else if (id === 'competitionStudent') {
                defaultOption = '<option value="">اختر الطالب</option>';
            }
            
            select.innerHTML = defaultOption;
            
            studentNames.forEach(name => {
                const option = document.createElement('option');
                option.value = name;
                option.textContent = name;
                select.appendChild(option);
            });
            
            if (currentValue && studentNames.includes(currentValue)) {
                select.value = currentValue;
            }
        }
    });
}

// وظائف التسميع
function addStudent() {
    const name = document.getElementById('studentName').value;
    const pages = parseInt(document.getElementById('pages').value);
    const pageNumber = parseInt(document.getElementById('pageNumber').value);
    const grade = document.getElementById('grade').value;
    const reciteType = document.getElementById('reciteType').value;
    const date = new Date().toISOString().split('T')[0];
    
    if (!name || !pages || !pageNumber || !grade || !reciteType) {
        showAlert('يرجى ملء جميع الحقول المطلوبة', 'danger');
        return;
    }
    
    const student = {
        id: Date.now(),
        name,
        pages,
        pageNumber,
        grade,
        reciteType,
        date
    };
    
    students.push(student);
    updateReciteTable();
    clearReciteForm();
    saveToLocalStorage();
    showAlert('تم إضافة بيانات الطالب بنجاح', 'success');
}

function updateReciteTable() {
    const tbody = document.getElementById('reciteTableBody');
    tbody.innerHTML = '';
    
    students.forEach((student, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${student.name}</td>
            <td>${student.pages}</td>
            <td>${student.pageNumber}</td>
            <td><span class="grade-${getGradeClass(student.grade)}">${student.grade}</span></td>
            <td>${student.reciteType}</td>
            <td>${formatDate(student.date)}</td>
            <td class="no-print">
                <button class="btn btn-sm btn-danger" onclick="deleteStudent(${student.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function getGradeClass(grade) {
    switch(grade) {
        case 'ممتاز': return 'excellent';
        case 'جيد جداً': return 'very-good';
        case 'جيد': return 'good';
        case 'ضعيف': return 'weak';
        default: return 'good';
    }
}

function deleteStudent(id) {
    if (confirm('هل تريد حذف هذا السجل؟')) {
        students = students.filter(student => student.id !== id);
        updateReciteTable();
        saveToLocalStorage();
        showAlert('تم حذف السجل بنجاح', 'success');
    }
}

function clearReciteForm() {
    document.getElementById('reciteForm').reset();
}

function saveDay() {
    if (students.length === 0) {
        showAlert('لا توجد بيانات لحفظها', 'warning');
        return;
    }
    
    const date = new Date().toISOString().split('T')[0];
    const dayData = {
        id: Date.now(),
        date,
        students: [...students],
        totalStudents: students.length,
        totalPages: students.reduce((sum, student) => sum + student.pages, 0)
    };
    
    savedDays.push(dayData);
    updateSavedDaysDropdown();
    students = [];
    updateReciteTable();
    saveToLocalStorage();
    showAlert('تم حفظ بيانات اليوم بنجاح', 'success');
}

function updateSavedDaysDropdown() {
    const dropdown = document.getElementById('savedDaysDropdown');
    dropdown.innerHTML = '<option value="">اختر يوماً محفوظاً</option>';
    
    savedDays.forEach((day, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${formatDate(day.date)} - ${day.totalStudents} طالب`;
        dropdown.appendChild(option);
    });
}

function loadSelectedDay() {
    const selectedIndex = document.getElementById('savedDaysDropdown').value;
    if (selectedIndex === '') {
        showAlert('يرجى اختيار يوم لعرضه', 'warning');
        return;
    }
    
    const selectedDay = savedDays[selectedIndex];
    students = [...selectedDay.students];
    updateReciteTable();
    showAlert('تم تحميل بيانات اليوم بنجاح', 'success');
}

function deleteSelectedDay() {
    const selectedIndex = document.getElementById('savedDaysDropdown').value;
    if (selectedIndex === '') {
        showAlert('يرجى اختيار يوم لحذفه', 'warning');
        return;
    }
    
    if (confirm('هل تريد حذف هذا اليوم؟')) {
        savedDays.splice(selectedIndex, 1);
        updateSavedDaysDropdown();
        saveToLocalStorage();
        showAlert('تم حذف اليوم بنجاح', 'success');
    }
}

// وظائف الغياب
function addAbsence() {
    const name = document.getElementById('absenceName').value.trim();
    const note = document.getElementById('absenceNote').value.trim();
    const date = new Date().toISOString().split('T')[0];
    
    if (!name) {
        showAlert('يرجى إدخال اسم الطالب', 'danger');
        return;
    }
    
    const absence = {
        id: Date.now(),
        name,
        note,
        date
    };
    
    absences.push(absence);
    updateAbsenceTable();
    clearAbsenceForm();
    saveToLocalStorage();
    showAlert('تم تسجيل الغياب بنجاح', 'success');
}

function updateAbsenceTable() {
    const tbody = document.getElementById('absenceTableBody');
    tbody.innerHTML = '';
    
    absences.forEach((absence, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${absence.name}</td>
            <td>${formatDate(absence.date)}</td>
            <td>${absence.note || '-'}</td>
            <td class="no-print">
                <button class="btn btn-sm btn-danger" onclick="deleteAbsence(${absence.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteAbsence(id) {
    if (confirm('هل تريد حذف هذا السجل؟')) {
        absences = absences.filter(absence => absence.id !== id);
        updateAbsenceTable();
        saveToLocalStorage();
        showAlert('تم حذف السجل بنجاح', 'success');
    }
}

function clearAbsenceForm() {
    document.getElementById('absenceForm').reset();
}

function saveAbsences() {
    if (absences.length === 0) {
        showAlert('لا توجد بيانات غياب لحفظها', 'warning');
        return;
    }
    
    const date = new Date().toISOString().split('T')[0];
    const absenceData = {
        id: Date.now(),
        date,
        absences: [...absences],
        totalAbsences: absences.length
    };
    
    savedAbsences.push(absenceData);
    updateSavedAbsencesDropdown();
    absences = [];
    updateAbsenceTable();
    saveToLocalStorage();
    showAlert('تم حفظ بيانات الغياب بنجاح', 'success');
}

function updateSavedAbsencesDropdown() {
    const dropdown = document.getElementById('savedAbsencesDropdown');
    dropdown.innerHTML = '<option value="">اختر سجل غياب محفوظ</option>';
    
    savedAbsences.forEach((absenceData, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${formatDate(absenceData.date)} - ${absenceData.totalAbsences} غائب`;
        dropdown.appendChild(option);
    });
}

function loadSelectedAbsence() {
    const selectedIndex = document.getElementById('savedAbsencesDropdown').value;
    if (selectedIndex === '') {
        showAlert('يرجى اختيار سجل غياب لعرضه', 'warning');
        return;
    }
    
    const selectedAbsence = savedAbsences[selectedIndex];
    absences = [...selectedAbsence.absences];
    updateAbsenceTable();
    showAlert('تم تحميل بيانات الغياب بنجاح', 'success');
}

function deleteSelectedAbsence() {
    const selectedIndex = document.getElementById('savedAbsencesDropdown').value;
    if (selectedIndex === '') {
        showAlert('يرجى اختيار سجل غياب لحذفه', 'warning');
        return;
    }
    
    if (confirm('هل تريد حذف هذا السجل؟')) {
        savedAbsences.splice(selectedIndex, 1);
        updateSavedAbsencesDropdown();
        saveToLocalStorage();
        showAlert('تم حذف السجل بنجاح', 'success');
    }
}

// وظائف الإحصائيات
function generateStatistics() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (!startDate || !endDate) {
        showAlert('يرجى تحديد المدة الزمنية', 'warning');
        return;
    }
    
    if (new Date(startDate) > new Date(endDate)) {
        showAlert('تاريخ البداية يجب أن يكون قبل تاريخ النهاية', 'danger');
        return;
    }
    
    const stats = calculateStatistics(startDate, endDate);
    updateStatisticsTable(stats);
    updateCharts(stats);
    showAlert('تم توليد الإحصائيات بنجاح', 'success');
}

function calculateStatistics(startDate, endDate) {
    const stats = {};
    
    // حساب إحصائيات التسميع
    savedDays.forEach(day => {
        if (day.date >= startDate && day.date <= endDate) {
            day.students.forEach(student => {
                if (!stats[student.name]) {
                    stats[student.name] = {
                        totalPages: 0,
                        newPages: 0,
                        absences: 0,
                        days: 0,
                        grades: []
                    };
                }
                
                stats[student.name].totalPages += student.pages;
                if (student.reciteType === 'جديد') {
                    stats[student.name].newPages += student.pages;
                }
                stats[student.name].days++;
                stats[student.name].grades.push(student.grade);
            });
        }
    });
    
    // حساب إحصائيات الغياب
    savedAbsences.forEach(absenceData => {
        if (absenceData.date >= startDate && absenceData.date <= endDate) {
            absenceData.absences.forEach(absence => {
                if (!stats[absence.name]) {
                    stats[absence.name] = {
                        totalPages: 0,
                        newPages: 0,
                        absences: 0,
                        days: 0,
                        grades: []
                    };
                }
                stats[absence.name].absences++;
            });
        }
    });
    
    // حساب المتوسطات والتقديرات
    Object.keys(stats).forEach(name => {
        const studentStats = stats[name];
        studentStats.averagePages = studentStats.days > 0 ? 
            (studentStats.newPages / studentStats.days).toFixed(2) : 0;
        studentStats.overallGrade = calculateOverallGrade(studentStats.grades);
    });
    
    return stats;
}

function calculateOverallGrade(grades) {
    if (grades.length === 0) return 'غير محدد';
    
    const gradeValues = {
        'ممتاز': 4,
        'جيد جداً': 3,
        'جيد': 2,
        'ضعيف': 1
    };
    
    const average = grades.reduce((sum, grade) => sum + (gradeValues[grade] || 0), 0) / grades.length;
    
    if (average >= 3.5) return 'ممتاز';
    if (average >= 2.5) return 'جيد جداً';
    if (average >= 1.5) return 'جيد';
    return 'ضعيف';
}

function updateStatisticsTable(stats) {
    const tbody = document.getElementById('statisticsTableBody');
    tbody.innerHTML = '';
    
    Object.keys(stats).forEach(name => {
        const studentStats = stats[name];
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${name}</td>
            <td>${studentStats.newPages}</td>
            <td>${studentStats.absences}</td>
            <td>${studentStats.averagePages}</td>
            <td><span class="grade-${getGradeClass(studentStats.overallGrade)}">${studentStats.overallGrade}</span></td>
        `;
        tbody.appendChild(row);
    });
}

function updateCharts(stats) {
    updatePagesChart(stats);
    updateAbsenceChart(stats);
}

function updatePagesChart(stats) {
    const ctx = document.getElementById('pagesChart').getContext('2d');
    const names = Object.keys(stats);
    const pages = names.map(name => stats[name].newPages);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: names,
            datasets: [{
                label: 'عدد الصفحات الجديدة',
                data: pages,
                backgroundColor: 'rgba(54, 162, 235, 0.8)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'إحصائيات الصفحات الجديدة'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function updateAbsenceChart(stats) {
    const ctx = document.getElementById('absenceChart').getContext('2d');
    const names = Object.keys(stats);
    const absences = names.map(name => stats[name].absences);
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: names,
            datasets: [{
                label: 'عدد أيام الغياب',
                data: absences,
                backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 205, 86, 0.8)',
                    'rgba(75, 192, 192, 0.8)',
                    'rgba(153, 102, 255, 0.8)',
                    'rgba(255, 159, 64, 0.8)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'توزيع الغياب بين الطلاب'
                }
            }
        }
    });
}

// وظائف معلومات الطلاب
function saveStudentInfo() {
    const formData = {
        studentNumber: document.getElementById('studentNumber').value.trim(),
        fullName: document.getElementById('fullName').value.trim(),
        fatherName: document.getElementById('fatherName').value.trim(),
        motherName: document.getElementById('motherName').value.trim(),
        birthDate: document.getElementById('birthDate').value,
        birthPlace: document.getElementById('birthPlace').value.trim(),
        familyMembers: parseInt(document.getElementById('familyMembers').value),
        nationalID: document.getElementById('nationalID').value.trim()
    };
    
    // التحقق من صحة البيانات
    if (!formData.studentNumber || !formData.fullName || !formData.fatherName || 
        !formData.motherName || !formData.birthDate || !formData.birthPlace || 
        !formData.familyMembers || !formData.nationalID) {
        showAlert('يرجى ملء جميع الحقول المطلوبة', 'danger');
        return;
    }
    
    // التحقق من عدم تكرار رقم الطالب
    const existingStudent = studentInfoList.find(student => 
        student.studentNumber === formData.studentNumber && 
        (editingIndex === null || studentInfoList.indexOf(student) !== editingIndex)
    );
    
    if (existingStudent) {
        showAlert('رقم الطالب موجود مسبقاً', 'danger');
        return;
    }
    
    const studentInfo = {
        id: editingIndex !== null ? studentInfoList[editingIndex].id : Date.now(),
        ...formData
    };
    
    if (editingIndex !== null) {
        studentInfoList[editingIndex] = studentInfo;
        editingIndex = null;
        showAlert('تم تحديث معلومات الطالب بنجاح', 'success');
    } else {
        studentInfoList.push(studentInfo);
        showAlert('تم حفظ معلومات الطالب بنجاح', 'success');
    }
    
    updateStudentInfoTable();
    clearStudentForm();
    saveToLocalStorage();
}

function updateStudentInfoTable() {
    const tbody = document.getElementById('studentInfoTableBody');
    tbody.innerHTML = '';
    
    studentInfoList.forEach((student, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.studentNumber}</td>
            <td>${student.fullName}</td>
            <td>${student.fatherName}</td>
            <td>${student.motherName}</td>
            <td>${formatDate(student.birthDate)}</td>
            <td>${student.birthPlace}</td>
            <td>${student.familyMembers}</td>
            <td>${student.nationalID}</td>
            <td class="no-print">
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-warning" onclick="editStudentInfo(${index})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" onclick="deleteStudentInfo(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function editStudentInfo(index) {
    const student = studentInfoList[index];
    
    document.getElementById('studentNumber').value = student.studentNumber;
    document.getElementById('fullName').value = student.fullName;
    document.getElementById('fatherName').value = student.fatherName;
    document.getElementById('motherName').value = student.motherName;
    document.getElementById('birthDate').value = student.birthDate;
    document.getElementById('birthPlace').value = student.birthPlace;
    document.getElementById('familyMembers').value = student.familyMembers;
    document.getElementById('nationalID').value = student.nationalID;
    
    editingIndex = index;
    
    // التمرير إلى النموذج
    document.getElementById('studentInfoForm').scrollIntoView({ behavior: 'smooth' });
}

function deleteStudentInfo(index) {
    if (confirm('هل تريد حذف معلومات هذا الطالب؟')) {
        studentInfoList.splice(index, 1);
        updateStudentInfoTable();
        saveToLocalStorage();
        showAlert('تم حذف معلومات الطالب بنجاح', 'success');
    }
}

function clearStudentForm() {
    document.getElementById('studentInfoForm').reset();
    editingIndex = null;
}

// وظائف مساعدة
function updateAllTables() {
    updateReciteTable();
    updateAbsenceTable();
    updateStudentInfoTable();
}

function updateAllDropdowns() {
    updateStudentDropdowns();
    updateSavedDaysDropdown();
    updateSavedAbsencesDropdown();
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA');
}

function showAlert(message, type = 'info') {
    // إنشاء عنصر التنبيه
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    // إضافة التنبيه إلى أعلى الصفحة
    const container = document.querySelector('.main-content .container');
    container.insertBefore(alertDiv, container.firstChild);
    
    // إزالة التنبيه تلقائياً بعد 5 ثوان
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

// وظيفة التقاط الصور
function captureTable(tableId) {
    const table = document.getElementById(tableId);
    if (!table) {
        showAlert('لم يتم العثور على الجدول', 'danger');
        return;
    }
    
    // إخفاء أعمدة الطباعة مؤقتاً
    const noPrintElements = table.querySelectorAll('.no-print');
    noPrintElements.forEach(el => el.style.display = 'none');
    
    html2canvas(table, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true
    }).then(canvas => {
        // استعادة أعمدة الطباعة
        noPrintElements.forEach(el => el.style.display = '');
        
        // تحميل الصورة
        const link = document.createElement('a');
        link.download = `جدول_${tableId}_${new Date().toISOString().split('T')[0]}.png`;
        link.href = canvas.toDataURL();
        link.click();
        
        showAlert('تم التقاط الصورة بنجاح', 'success');
    }).catch(error => {
        // استعادة أعمدة الطباعة في حالة الخطأ
        noPrintElements.forEach(el => el.style.display = '');
        showAlert('حدث خطأ أثناء التقاط الصورة', 'danger');
        console.error('Error capturing table:', error);
    });
}

// وظائف إضافية للتحسين
function exportToCSV(tableId, filename) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    let csv = [];
    const rows = table.querySelectorAll('tr');
    
    for (let i = 0; i < rows.length; i++) {
        const row = [];
        const cols = rows[i].querySelectorAll('td, th');
        
        for (let j = 0; j < cols.length; j++) {
            // تجاهل أعمدة الطباعة
            if (!cols[j].classList.contains('no-print')) {
                row.push(cols[j].innerText);
            }
        }
        csv.push(row.join(','));
    }
    
    const csvFile = new Blob([csv.join('\n')], { type: 'text/csv' });
    const downloadLink = document.createElement('a');
    downloadLink.download = filename;
    downloadLink.href = window.URL.createObjectURL(csvFile);
    downloadLink.style.display = 'none';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
}

// تحسين الأداء - تحديث الجداول بشكل مؤجل
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// البحث في الجداول
function searchTable(tableId, searchTerm) {
    const table = document.getElementById(tableId);
    const rows = table.querySelectorAll('tbody tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        const shouldShow = text.includes(searchTerm.toLowerCase());
        row.style.display = shouldShow ? '' : 'none';
    });
}

// تصدير البيانات
function exportAllData() {
    const data = {
        students,
        absences,
        savedDays,
        savedAbsences,
        studentNames,
        studentInfoList,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `student_data_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showAlert('تم تصدير البيانات بنجاح', 'success');
}

// استيراد البيانات
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (confirm('هل تريد استبدال البيانات الحالية بالبيانات المستوردة؟')) {
                students = data.students || [];
                absences = data.absences || [];
                savedDays = data.savedDays || [];
                savedAbsences = data.savedAbsences || [];
                studentNames = data.studentNames || [];
                studentInfoList = data.studentInfoList || [];
                
                saveToLocalStorage();
                updateAllTables();
                updateAllDropdowns();
                
                showAlert('تم استيراد البيانات بنجاح', 'success');
            }
        } catch (error) {
            showAlert('خطأ في قراءة الملف', 'danger');
        }
    };
    reader.readAsText(file);
}

// وظائف ترتيب الطلاب حسب تسميع الغيبي
function generateRanking() {
    const startDate = document.getElementById('rankingStartDate').value;
    const endDate = document.getElementById('rankingEndDate').value;
    
    if (!startDate || !endDate) {
        showAlert('يرجى تحديد المدة الزمنية', 'warning');
        return;
    }
    
    if (new Date(startDate) > new Date(endDate)) {
        showAlert('تاريخ البداية يجب أن يكون قبل تاريخ النهاية', 'danger');
        return;
    }
    
    const rankingData = calculateRankingData(startDate, endDate);
    updateRankingTable(rankingData);
    updateRankingStats(rankingData);
    updateRankingCharts(rankingData);
    updateTopStudents(rankingData);
    showAlert('تم توليد ترتيب الطلاب بنجاح', 'success');
}

function calculateRankingData(startDate, endDate) {
    const studentStats = {};
    
    // حساب إحصائيات التسميع
    savedDays.forEach(day => {
        if (day.date >= startDate && day.date <= endDate) {
            day.students.forEach(student => {
                if (!studentStats[student.name]) {
                    studentStats[student.name] = {
                        name: student.name,
                        totalPages: 0,
                        newPages: 0,
                        attendanceDays: 0,
                        absences: 0,
                        grades: [],
                        reciteTypes: []
                    };
                }
                
                studentStats[student.name].totalPages += student.pages;
                if (student.reciteType === 'جديد') {
                    studentStats[student.name].newPages += student.pages;
                }
                studentStats[student.name].attendanceDays++;
                studentStats[student.name].grades.push(student.grade);
                studentStats[student.name].reciteTypes.push(student.reciteType);
            });
        }
    });
    
    // حساب إحصائيات الغياب
    savedAbsences.forEach(absenceData => {
        if (absenceData.date >= startDate && absenceData.date <= endDate) {
            absenceData.absences.forEach(absence => {
                if (!studentStats[absence.name]) {
                    studentStats[absence.name] = {
                        name: absence.name,
                        totalPages: 0,
                        newPages: 0,
                        attendanceDays: 0,
                        absences: 0,
                        grades: [],
                        reciteTypes: []
                    };
                }
                studentStats[absence.name].absences++;
            });
        }
    });
    
    // حساب المتوسطات والنقاط
    const rankingArray = Object.values(studentStats).map(student => {
        student.averagePages = student.attendanceDays > 0 ? 
            (student.newPages / student.attendanceDays).toFixed(2) : 0;
        student.overallGrade = calculateOverallGrade(student.grades);
        student.points = calculateStudentPoints(student);
        student.badge = getStudentBadge(student);
        student.performance = getPerformanceLevel(student);
        return student;
    });
    
    // ترتيب الطلاب حسب النقاط
    rankingArray.sort((a, b) => b.points - a.points);
    
    // إضافة الترتيب
    rankingArray.forEach((student, index) => {
        student.rank = index + 1;
        student.rankClass = getRankClass(index + 1);
    });
    
    return rankingArray;
}

function calculateStudentPoints(student) {
    let points = 0;
    
    // نقاط الصفحات الجديدة (50% من النقاط)
    points += student.newPages * 2;
    
    // نقاط التقدير (30% من النقاط)
    const gradePoints = {
        'ممتاز': 10,
        'جيد جداً': 7,
        'جيد': 5,
        'ضعيف': 2
    };
    
    const totalGradePoints = student.grades.reduce((sum, grade) => 
        sum + (gradePoints[grade] || 0), 0);
    points += totalGradePoints;
    
    // نقاط الحضور (15% من النقاط)
    points += student.attendanceDays * 3;
    
    // خصم نقاط الغياب (5% من النقاط)
    points -= student.absences * 5;
    
    // مكافأة الاستمرارية
    if (student.attendanceDays >= 20) points += 50;
    else if (student.attendanceDays >= 15) points += 30;
    else if (student.attendanceDays >= 10) points += 20;
    
    // مكافأة التميز في التقدير
    const excellentGrades = student.grades.filter(grade => grade === 'ممتاز').length;
    if (excellentGrades >= student.grades.length * 0.8) points += 100;
    else if (excellentGrades >= student.grades.length * 0.6) points += 50;
    
    return Math.max(0, Math.round(points));
}

function getStudentBadge(student) {
    if (student.newPages >= 100 && student.overallGrade === 'ممتاز') {
        return { text: 'متفوق', class: 'gold' };
    } else if (student.newPages >= 75 && (student.overallGrade === 'ممتاز' || student.overallGrade === 'جيد جداً')) {
        return { text: 'ممتاز', class: 'silver' };
    } else if (student.newPages >= 50) {
        return { text: 'جيد', class: 'bronze' };
    } else if (student.newPages >= 25) {
        return { text: 'مقبول', class: 'good' };
    } else {
        return { text: 'يحتاج تحسين', class: 'needs-improvement' };
    }
}

function getPerformanceLevel(student) {
    const score = (student.newPages * 0.4) + (student.attendanceDays * 0.3) + 
                  (getGradeValue(student.overallGrade) * 0.2) - (student.absences * 0.1);
    
    if (score >= 80) return 'ممتاز';
    else if (score >= 60) return 'جيد جداً';
    else if (score >= 40) return 'جيد';
    else return 'يحتاج تحسين';
}

function getGradeValue(grade) {
    const values = { 'ممتاز': 100, 'جيد جداً': 80, 'جيد': 60, 'ضعيف': 40 };
    return values[grade] || 0;
}

function getRankClass(rank) {
    if (rank === 1) return 'rank-1';
    else if (rank === 2) return 'rank-2';
    else if (rank === 3) return 'rank-3';
    else if (rank <= 10) return 'rank-top10';
    else return 'rank-normal';
}

function updateRankingTable(rankingData) {
    const tbody = document.getElementById('rankingTableBody');
    tbody.innerHTML = '';
    
    rankingData.forEach((student, index) => {
        const row = document.createElement('tr');
        row.className = 'ranking-row';
        
        let trophyIcon = '';
        if (student.rank === 1) trophyIcon = '<i class="fas fa-trophy trophy-gold"></i>';
        else if (student.rank === 2) trophyIcon = '<i class="fas fa-trophy trophy-silver"></i>';
        else if (student.rank === 3) trophyIcon = '<i class="fas fa-trophy trophy-bronze"></i>';
        
        row.innerHTML = `
            <td>
                <span class="ranking-badge ${student.rankClass}">
                    ${student.rank} ${trophyIcon}
                </span>
            </td>
            <td><strong>${student.name}</strong></td>
            <td>${student.newPages}</td>
            <td>${student.averagePages}</td>
            <td>${student.attendanceDays}</td>
            <td>${student.absences}</td>
            <td><span class="grade-${getGradeClass(student.overallGrade)}">${student.overallGrade}</span></td>
            <td>
                <span class="points-display">
                    <i class="fas fa-star"></i>
                    ${student.points}
                </span>
            </td>
            <td><span class="ranking-badge ${student.badge.class}">${student.badge.text}</span></td>
        `;
        tbody.appendChild(row);
    });
}

function updateRankingStats(rankingData) {
    const totalStudents = rankingData.length;
    const totalPages = rankingData.reduce((sum, student) => sum + student.newPages, 0);
    const totalGrades = rankingData.reduce((sum, student) => sum + student.grades.length, 0);
    const averageGrade = totalGrades > 0 ? 
        (rankingData.reduce((sum, student) => sum + getGradeValue(student.overallGrade), 0) / totalStudents).toFixed(1) : 0;
    const activeDays = Math.max(...rankingData.map(student => student.attendanceDays), 0);
    
    document.getElementById('totalStudentsRanking').textContent = totalStudents;
    document.getElementById('totalPagesRanking').textContent = totalPages;
    document.getElementById('averageGradeRanking').textContent = averageGrade + '%';
    document.getElementById('activeDaysRanking').textContent = activeDays;
}

function updateRankingCharts(rankingData) {
    updateRankingBarChart(rankingData);
    updatePerformanceChart(rankingData);
}

function updateRankingBarChart(rankingData) {
    const ctx = document.getElementById('rankingChart').getContext('2d');
    const topStudents = rankingData.slice(0, 10);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: topStudents.map(student => student.name),
            datasets: [{
                label: 'النقاط',
                data: topStudents.map(student => student.points),
                backgroundColor: topStudents.map((student, index) => {
                    if (index === 0) return 'rgba(255, 215, 0, 0.8)';
                    else if (index === 1) return 'rgba(192, 192, 192, 0.8)';
                    else if (index === 2) return 'rgba(205, 127, 50, 0.8)';
                    else return 'rgba(54, 162, 235, 0.8)';
                }),
                borderColor: topStudents.map((student, index) => {
                    if (index === 0) return 'rgba(255, 215, 0, 1)';
                    else if (index === 1) return 'rgba(192, 192, 192, 1)';
                    else if (index === 2) return 'rgba(205, 127, 50, 1)';
                    else return 'rgba(54, 162, 235, 1)';
                }),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'ترتيب أفضل 10 طلاب'
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'النقاط'
                    }
                }
            }
        }
    });
}

function updatePerformanceChart(rankingData) {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    const performanceLevels = {
        'ممتاز': 0,
        'جيد جداً': 0,
        'جيد': 0,
        'يحتاج تحسين': 0
    };
    
    rankingData.forEach(student => {
        performanceLevels[student.performance]++;
    });
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(performanceLevels),
            datasets: [{
                data: Object.values(performanceLevels),
                backgroundColor: [
                    'rgba(40, 167, 69, 0.8)',
                    'rgba(23, 162, 184, 0.8)',
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(220, 53, 69, 0.8)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'توزيع مستويات الأداء'
                }
            }
        }
    });
}

function updateTopStudents(rankingData) {
    const topThree = rankingData.slice(0, 3);
    const container = document.getElementById('topStudents');
    container.innerHTML = '';
    
    topThree.forEach((student, index) => {
        const placeClass = index === 0 ? 'first-place' : index === 1 ? 'second-place' : 'third-place';
        const rankNumber = index + 1;
        
        const card = document.createElement('div');
        card.className = 'col-md-4 mb-3';
        card.innerHTML = `
            <div class="top-student-card ${placeClass}">
                <div class="student-rank">${rankNumber}</div>
                <div class="student-name">${student.name}</div>
                <div class="student-score">${student.points} نقطة</div>
                <div class="student-pages">${student.newPages} صفحة جديدة</div>
                <div class="mt-2">
                    <span class="ranking-badge ${student.badge.class}">${student.badge.text}</span>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
    
    // إضافة رسالة إذا لم يكن هناك طلاب كافيين
    if (topThree.length === 0) {
        container.innerHTML = '<div class="col-12"><p class="text-muted text-center">لا توجد بيانات كافية لعرض أفضل الطلاب</p></div>';
    }
}

// تحديث وظيفة تعيين التاريخ لتشمل حقول ترتيب الطلاب
function setCurrentDate() {
    const today = new Date();
    const formattedDate = today.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    });
    document.getElementById('currentDate').textContent = formattedDate;
    
    // تعيين التاريخ في حقول التاريخ
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const todayISO = today.toISOString().split('T')[0];
    dateInputs.forEach(input => {
        if (!input.value) {
            input.value = todayISO;
        }
    });
    
    // تعيين تاريخ بداية الشهر لترتيب الطلاب
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayISO = firstDayOfMonth.toISOString().split('T')[0];
    
    const rankingStartDate = document.getElementById('rankingStartDate');
    const rankingEndDate = document.getElementById('rankingEndDate');
    
    if (rankingStartDate && !rankingStartDate.value) {
        rankingStartDate.value = firstDayISO;
    }
    if (rankingEndDate && !rankingEndDate.value) {
        rankingEndDate.value = todayISO;
    }
}

// متغيرات المسابقة الشهرية
let competitionData = [];
let competitionStats = {
    totalParticipants: 0,
    totalPoints: 0,
    averagePoints: 0,
    currentMonth: new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })
};

// تحميل بيانات المسابقة عند بدء التطبيق
document.addEventListener('DOMContentLoaded', function() {
    loadCompetitionData();
    updateCompetitionDropdown();
    updateCompetitionStats();
    updateCompetitionRanking();
    
    // إضافة مستمع الأحداث لنموذج المسابقة
    document.getElementById('competitionForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addCompetitionPoints();
    });
});

// تحميل بيانات المسابقة من localStorage
function loadCompetitionData() {
    competitionData = JSON.parse(localStorage.getItem('competitionData')) || [];
    competitionStats = JSON.parse(localStorage.getItem('competitionStats')) || {
        totalParticipants: 0,
        totalPoints: 0,
        averagePoints: 0,
        currentMonth: new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })
    };
}

// حفظ بيانات المسابقة في localStorage
function saveCompetitionData() {
    localStorage.setItem('competitionData', JSON.stringify(competitionData));
    localStorage.setItem('competitionStats', JSON.stringify(competitionStats));
}

// تحديث قائمة الطلاب في المسابقة
function updateCompetitionDropdown() {
    const select = document.getElementById('competitionStudent');
    if (select) {
        const currentValue = select.value;
        select.innerHTML = '<option value="">اختر الطالب</option>';
        
        studentNames.forEach(name => {
            const option = document.createElement('option');
            option.value = name;
            option.textContent = name;
            select.appendChild(option);
        });
        
        if (currentValue && studentNames.includes(currentValue)) {
            select.value = currentValue;
        }
    }
}

// إضافة نقاط للطالب
function addCompetitionPoints() {
    const studentName = document.getElementById('competitionStudent').value;
    const points = parseInt(document.getElementById('competitionPoints').value);
    const activityType = document.getElementById('activityType').value;
    const note = document.getElementById('competitionNote').value.trim();
    const date = new Date().toISOString().split('T')[0];
    
    if (!studentName || !points || !activityType) {
        showAlert('يرجى ملء جميع الحقول المطلوبة', 'danger');
        return;
    }
    
    if (points < 1 || points > 100) {
        showAlert('النقاط يجب أن تكون بين 1 و 100', 'warning');
        return;
    }
    
    const competitionEntry = {
        id: Date.now(),
        studentName,
        points,
        activityType,
        note,
        date,
        month: new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })
    };
    
    competitionData.push(competitionEntry);
    updateCompetitionTable();
    updateCompetitionStats();
    updateCompetitionRanking();
    clearCompetitionForm();
    saveCompetitionData();
    
    // إضافة تأثير بصري
    const pointsElement = document.getElementById('totalPoints');
    if (pointsElement) {
        pointsElement.classList.add('points-animation');
        setTimeout(() => pointsElement.classList.remove('points-animation'), 500);
    }
    
    showAlert(`تم إضافة ${points} نقطة للطالب ${studentName} بنجاح`, 'success');
}

// تحديث جدول المسابقة
function updateCompetitionTable() {
    const tbody = document.getElementById('competitionTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // ترتيب البيانات حسب التاريخ (الأحدث أولاً)
    const sortedData = competitionData.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedData.forEach((entry, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${entry.studentName}</td>
            <td><span class="points-badge ${getPointsClass(entry.points)}">${entry.points}</span></td>
            <td><span class="activity-type-badge ${getActivityClass(entry.activityType)}">${entry.activityType}</span></td>
            <td>${entry.note || '-'}</td>
            <td>${formatDate(entry.date)}</td>
            <td class="no-print">
                <button class="btn btn-sm btn-danger" onclick="deleteCompetitionEntry(${entry.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// تحديد فئة النقاط للتلوين
function getPointsClass(points) {
    if (points >= 20) return 'points-high';
    if (points >= 10) return 'points-medium';
    return 'points-low';
}

// تحديد فئة النشاط للتلوين
function getActivityClass(activityType) {
    switch(activityType) {
        case 'تسميع ممتاز': return 'activity-recite';
        case 'مشاركة فعالة': return 'activity-participate';
        case 'حفظ إضافي': return 'activity-extra';
        case 'سلوك متميز': return 'activity-behavior';
        case 'مساعدة الآخرين': return 'activity-help';
        default: return 'activity-other';
    }
}

// حذف إدخال من المسابقة
function deleteCompetitionEntry(id) {
    if (confirm('هل تريد حذف هذا الإدخال؟')) {
        competitionData = competitionData.filter(entry => entry.id !== id);
        updateCompetitionTable();
        updateCompetitionStats();
        updateCompetitionRanking();
        saveCompetitionData();
        showAlert('تم حذف الإدخال بنجاح', 'success');
    }
}

// مسح نموذج المسابقة
function clearCompetitionForm() {
    document.getElementById('competitionForm').reset();
}

// تحديث إحصائيات المسابقة
function updateCompetitionStats() {
    const currentMonth = new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
    const currentMonthData = competitionData.filter(entry => entry.month === currentMonth);
    
    const participants = new Set(currentMonthData.map(entry => entry.studentName));
    const totalPoints = currentMonthData.reduce((sum, entry) => sum + entry.points, 0);
    const averagePoints = participants.size > 0 ? (totalPoints / participants.size).toFixed(1) : 0;
    
    competitionStats = {
        totalParticipants: participants.size,
        totalPoints,
        averagePoints,
        currentMonth
    };
    
    // تحديث العناصر في الواجهة
    const totalParticipantsEl = document.getElementById('totalParticipants');
    const totalPointsEl = document.getElementById('totalPoints');
    const averagePointsEl = document.getElementById('averagePoints');
    const competitionMonthEl = document.getElementById('competitionMonth');
    
    if (totalParticipantsEl) totalParticipantsEl.textContent = competitionStats.totalParticipants;
    if (totalPointsEl) totalPointsEl.textContent = competitionStats.totalPoints;
    if (averagePointsEl) averagePointsEl.textContent = competitionStats.averagePoints;
    if (competitionMonthEl) competitionMonthEl.textContent = competitionStats.currentMonth;
    
    saveCompetitionData();
}

// تحديث ترتيب المسابقة
function updateCompetitionRanking() {
    const currentMonth = new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
    const currentMonthData = competitionData.filter(entry => entry.month === currentMonth);
    
    // حساب مجموع النقاط لكل طالب
    const studentTotals = {};
    currentMonthData.forEach(entry => {
        if (!studentTotals[entry.studentName]) {
            studentTotals[entry.studentName] = 0;
        }
        studentTotals[entry.studentName] += entry.points;
    });
    
    // ترتيب الطلاب حسب النقاط
    const sortedStudents = Object.entries(studentTotals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10); // أفضل 10 طلاب
    
    const rankingContainer = document.getElementById('competitionRanking');
    if (!rankingContainer) return;
    
    if (sortedStudents.length === 0) {
        rankingContainer.innerHTML = '<p class="text-muted text-center">لا توجد بيانات للعرض</p>';
        return;
    }
    
    let rankingHTML = '';
    sortedStudents.forEach((student, index) => {
        const [name, points] = student;
        const position = index + 1;
        let rankClass = '';
        let medalIcon = '';
        
        if (position === 1) {
            rankClass = 'first-place';
            medalIcon = '<i class="fas fa-medal gold-medal medal-icon"></i>';
        } else if (position === 2) {
            rankClass = 'second-place';
            medalIcon = '<i class="fas fa-medal silver-medal medal-icon"></i>';
        } else if (position === 3) {
            rankClass = 'third-place';
            medalIcon = '<i class="fas fa-medal bronze-medal medal-icon"></i>';
        }
        
        rankingHTML += `
            <div class="ranking-item ${rankClass}">
                <div class="ranking-position">${position}</div>
                <div class="ranking-details">
                    <div class="ranking-name">${name}</div>
                    <div class="ranking-points">${points} نقطة</div>
                </div>
                ${medalIcon}
            </div>
        `;
    });
    
    rankingContainer.innerHTML = rankingHTML;
}

// تصدير بيانات المسابقة
function exportCompetitionData() {
    if (competitionData.length === 0) {
        showAlert('لا توجد بيانات للتصدير', 'warning');
        return;
    }
    
    const currentMonth = new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
    const exportData = {
        month: currentMonth,
        exportDate: new Date().toISOString(),
        stats: competitionStats,
        data: competitionData,
        summary: generateCompetitionSummary()
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `مسابقة_${currentMonth.replace(/\s+/g, '_')}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    showAlert('تم تصدير البيانات بنجاح', 'success');
}

// إنشاء ملخص المسابقة
function generateCompetitionSummary() {
    const currentMonth = new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
    const currentMonthData = competitionData.filter(entry => entry.month === currentMonth);
    
    const studentTotals = {};
    const activityCounts = {};
    
    currentMonthData.forEach(entry => {
        // حساب مجموع النقاط لكل طالب
        if (!studentTotals[entry.studentName]) {
            studentTotals[entry.studentName] = 0;
        }
        studentTotals[entry.studentName] += entry.points;
        
        // حساب عدد الأنشطة
        if (!activityCounts[entry.activityType]) {
            activityCounts[entry.activityType] = 0;
        }
        activityCounts[entry.activityType]++;
    });
    
    const topStudents = Object.entries(studentTotals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    return {
        topStudents,
        activityCounts,
        totalEntries: currentMonthData.length,
        dateRange: {
            start: currentMonthData.length > 0 ? Math.min(...currentMonthData.map(e => new Date(e.date))) : null,
            end: currentMonthData.length > 0 ? Math.max(...currentMonthData.map(e => new Date(e.date))) : null
        }
    };
}

// إعادة تعيين المسابقة
function resetCompetition() {
    if (confirm('هل تريد إعادة تعيين جميع بيانات المسابقة؟ هذا الإجراء لا يمكن التراجع عنه.')) {
        competitionData = [];
        competitionStats = {
            totalParticipants: 0,
            totalPoints: 0,
            averagePoints: 0,
            currentMonth: new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' })
        };
        
        updateCompetitionTable();
        updateCompetitionStats();
        updateCompetitionRanking();
        saveCompetitionData();
        
        showAlert('تم إعادة تعيين المسابقة بنجاح', 'success');
    }
}

// إنشاء تقرير المسابقة
function generateCompetitionReport() {
    const currentMonth = new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
    const currentMonthData = competitionData.filter(entry => entry.month === currentMonth);
    
    if (currentMonthData.length === 0) {
        showAlert('لا توجد بيانات لإنشاء التقرير', 'warning');
        return;
    }
    
    const summary = generateCompetitionSummary();
    const reportHTML = generateCompetitionReportHTML(summary, currentMonthData);
    
    const blob = new Blob([reportHTML], { type: 'text/html; charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `تقرير_المسابقة_${currentMonth.replace(/\s+/g, '_')}.html`;
    link.click();
    
    URL.revokeObjectURL(url);
    showAlert('تم إنشاء التقرير بنجاح', 'success');
}

// إنشاء HTML لتقرير المسابقة
function generateCompetitionReportHTML(summary, data) {
    const currentMonth = new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
    
    return `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>تقرير المسابقة الشهرية - ${currentMonth}</title>
    <style>
        body { font-family: 'Arial', sans-serif; margin: 20px; direction: rtl; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #007bff; padding-bottom: 20px; }
        .stats { display: flex; justify-content: space-around; margin-bottom: 30px; }
        .stat-box { text-align: center; padding: 20px; background: #f8f9fa; border-radius: 10px; }
        .stat-number { font-size: 2rem; font-weight: bold; color: #007bff; }
        .stat-label { color: #6c757d; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: center; }
        th { background: #007bff; color: white; }
        .top-students { background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
        .student-rank { display: flex; justify-content: space-between; padding: 10px; margin: 5px 0; background: white; border-radius: 5px; }
        .rank-1 { border-left: 4px solid #ffd700; }
        .rank-2 { border-left: 4px solid #c0c0c0; }
        .rank-3 { border-left: 4px solid #cd7f32; }
        .footer { text-align: center; margin-top: 30px; color: #6c757d; font-size: 0.9rem; }
    </style>
</head>
<body>
    <div class="header">
        <h1>تقرير المسابقة الشهرية</h1>
        <h2>${currentMonth}</h2>
        <p>تاريخ التقرير: ${new Date().toLocaleDateString('ar-SA')}</p>
    </div>
    
    <div class="stats">
        <div class="stat-box">
            <div class="stat-number">${competitionStats.totalParticipants}</div>
            <div class="stat-label">المشاركون</div>
        </div>
        <div class="stat-box">
            <div class="stat-number">${competitionStats.totalPoints}</div>
            <div class="stat-label">مجموع النقاط</div>
        </div>
        <div class="stat-box">
            <div class="stat-number">${competitionStats.averagePoints}</div>
            <div class="stat-label">متوسط النقاط</div>
        </div>
        <div class="stat-box">
            <div class="stat-number">${data.length}</div>
            <div class="stat-label">إجمالي الأنشطة</div>
        </div>
    </div>
    
    <div class="top-students">
        <h3>أفضل 5 طلاب</h3>
        ${summary.topStudents.map((student, index) => `
            <div class="student-rank rank-${index + 1}">
                <span><strong>${index + 1}. ${student[0]}</strong></span>
                <span>${student[1]} نقطة</span>
            </div>
        `).join('')}
    </div>
    
    <h3>تفاصيل جميع الأنشطة</h3>
    <table>
        <thead>
            <tr>
                <th>#</th>
                <th>اسم الطالب</th>
                <th>النقاط</th>
                <th>نوع النشاط</th>
                <th>الملاحظة</th>
                <th>التاريخ</th>
            </tr>
        </thead>
        <tbody>
            ${data.map((entry, index) => `
                <tr>
                    <td>${index + 1}</td>
                    <td>${entry.studentName}</td>
                    <td>${entry.points}</td>
                    <td>${entry.activityType}</td>
                    <td>${entry.note || '-'}</td>
                    <td>${formatDate(entry.date)}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>
    
    <div class="footer">
        <p>تم إنشاء هذا التقرير بواسطة نظام متابعة الطلاب المتطور</p>
        <p>© 2024 جميع الحقوق محفوظة</p>
    </div>
</body>
</html>
    `;
}

// تحديث قوائم الطلاب في جميع التبويبات (تحديث الدالة الموجودة)
function updateAllDropdowns() {
    updateStudentDropdowns();
    updateCompetitionDropdown();
    updateSavedDaysDropdown();
    updateSavedAbsencesDropdown();
}

// تحديث جميع الجداول (تحديث الدالة الموجودة)
function updateAllTables() {
    updateReciteTable();
    updateAbsenceTable();
    updateCompetitionTable();
    updateStudentInfoTable();
}
