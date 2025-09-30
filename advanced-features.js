// ميزات متقدمة للموقع

// إعدادات التطبيق
const APP_CONFIG = {
    version: '2.0.0',
    theme: 'default',
    language: 'ar',
    autoSave: true,
    notifications: true
};

// نظام الإشعارات
class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.init();
    }
    
    init() {
        this.createNotificationContainer();
    }
    
    createNotificationContainer() {
        if (!document.getElementById('notification-container')) {
            const container = document.createElement('div');
            container.id = 'notification-container';
            container.className = 'notification-container';
            document.body.appendChild(container);
        }
    }
    
    show(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getIcon(type)}"></i>
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        const container = document.getElementById('notification-container');
        container.appendChild(notification);
        
        // إضافة تأثير الظهور
        setTimeout(() => notification.classList.add('show'), 100);
        
        // إزالة الإشعار تلقائياً
        if (duration > 0) {
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }, duration);
        }
        
        return notification;
    }
    
    getIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
}

// إنشاء نظام الإشعارات
const notifications = new NotificationSystem();

// نظام البحث المتقدم
class SearchSystem {
    constructor() {
        this.searchHistory = JSON.parse(localStorage.getItem('searchHistory')) || [];
        this.init();
    }
    
    init() {
        this.createSearchInterface();
        this.bindEvents();
    }
    
    createSearchInterface() {
        const searchHTML = `
            <div class="search-container">
                <div class="search-box">
                    <input type="text" id="globalSearch" placeholder="البحث في جميع البيانات..." class="form-control">
                    <button class="btn btn-primary" onclick="searchSystem.performSearch()">
                        <i class="fas fa-search"></i>
                    </button>
                </div>
                <div class="search-filters">
                    <select id="searchCategory" class="form-select">
                        <option value="all">جميع الفئات</option>
                        <option value="students">الطلاب</option>
                        <option value="absences">الغياب</option>
                        <option value="info">معلومات الطلاب</option>
                    </select>
                    <input type="date" id="searchDateFrom" class="form-control" placeholder="من تاريخ">
                    <input type="date" id="searchDateTo" class="form-control" placeholder="إلى تاريخ">
                </div>
                <div class="search-results" id="searchResults"></div>
            </div>
        `;
        
        // إضافة واجهة البحث إلى الهيدر
        const header = document.querySelector('.header-section .container .row');
        if (header) {
            const searchCol = document.createElement('div');
            searchCol.className = 'col-12 mt-3';
            searchCol.innerHTML = searchHTML;
            header.appendChild(searchCol);
        }
    }
    
    bindEvents() {
        const searchInput = document.getElementById('globalSearch');
        if (searchInput) {
            searchInput.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });
        }
    }
    
    performSearch() {
        const query = document.getElementById('globalSearch').value.trim();
        const category = document.getElementById('searchCategory').value;
        const dateFrom = document.getElementById('searchDateFrom').value;
        const dateTo = document.getElementById('searchDateTo').value;
        
        if (!query) {
            notifications.show('يرجى إدخال كلمة البحث', 'warning');
            return;
        }
        
        const results = this.search(query, category, dateFrom, dateTo);
        this.displayResults(results);
        this.addToHistory(query);
    }
    
    search(query, category, dateFrom, dateTo) {
        const results = [];
        const searchTerm = query.toLowerCase();
        
        // البحث في بيانات التسميع
        if (category === 'all' || category === 'students') {
            savedDays.forEach(day => {
                if (this.isDateInRange(day.date, dateFrom, dateTo)) {
                    day.students.forEach(student => {
                        if (student.name.toLowerCase().includes(searchTerm)) {
                            results.push({
                                type: 'تسميع',
                                data: student,
                                date: day.date
                            });
                        }
                    });
                }
            });
        }
        
        // البحث في بيانات الغياب
        if (category === 'all' || category === 'absences') {
            savedAbsences.forEach(absenceData => {
                if (this.isDateInRange(absenceData.date, dateFrom, dateTo)) {
                    absenceData.absences.forEach(absence => {
                        if (absence.name.toLowerCase().includes(searchTerm)) {
                            results.push({
                                type: 'غياب',
                                data: absence,
                                date: absenceData.date
                            });
                        }
                    });
                }
            });
        }
        
        // البحث في معلومات الطلاب
        if (category === 'all' || category === 'info') {
            studentInfoList.forEach(student => {
                if (student.fullName.toLowerCase().includes(searchTerm) ||
                    student.studentNumber.includes(searchTerm)) {
                    results.push({
                        type: 'معلومات طالب',
                        data: student,
                        date: null
                    });
                }
            });
        }
        
        return results;
    }
    
    isDateInRange(date, from, to) {
        if (!from && !to) return true;
        const checkDate = new Date(date);
        const fromDate = from ? new Date(from) : new Date('1900-01-01');
        const toDate = to ? new Date(to) : new Date('2100-12-31');
        return checkDate >= fromDate && checkDate <= toDate;
    }
    
    displayResults(results) {
        const resultsContainer = document.getElementById('searchResults');
        
        if (results.length === 0) {
            resultsContainer.innerHTML = '<p class="text-muted">لم يتم العثور على نتائج</p>';
            return;
        }
        
        let html = `<h6>نتائج البحث (${results.length})</h6><div class="search-results-list">`;
        
        results.forEach((result, index) => {
            html += `
                <div class="search-result-item" onclick="searchSystem.selectResult(${index})">
                    <div class="result-type">${result.type}</div>
                    <div class="result-content">
                        ${this.formatResultContent(result)}
                    </div>
                    ${result.date ? `<div class="result-date">${formatDate(result.date)}</div>` : ''}
                </div>
            `;
        });
        
        html += '</div>';
        resultsContainer.innerHTML = html;
        resultsContainer.style.display = 'block';
    }
    
    formatResultContent(result) {
        switch (result.type) {
            case 'تسميع':
                return `${result.data.name} - ${result.data.pages} صفحة - ${result.data.grade}`;
            case 'غياب':
                return `${result.data.name} - ${result.data.note || 'بدون ملاحظة'}`;
            case 'معلومات طالب':
                return `${result.data.fullName} - رقم: ${result.data.studentNumber}`;
            default:
                return 'غير محدد';
        }
    }
    
    addToHistory(query) {
        if (!this.searchHistory.includes(query)) {
            this.searchHistory.unshift(query);
            if (this.searchHistory.length > 10) {
                this.searchHistory.pop();
            }
            localStorage.setItem('searchHistory', JSON.stringify(this.searchHistory));
        }
    }
}

// نظام التقارير المتقدمة
class ReportSystem {
    constructor() {
        this.reports = [];
    }
    
    generateDetailedReport(startDate, endDate) {
        const report = {
            period: { start: startDate, end: endDate },
            summary: this.generateSummary(startDate, endDate),
            studentDetails: this.generateStudentDetails(startDate, endDate),
            charts: this.generateChartData(startDate, endDate),
            recommendations: this.generateRecommendations(startDate, endDate)
        };
        
        return report;
    }
    
    generateSummary(startDate, endDate) {
        let totalStudents = new Set();
        let totalPages = 0;
        let totalAbsences = 0;
        let totalDays = 0;
        
        savedDays.forEach(day => {
            if (day.date >= startDate && day.date <= endDate) {
                totalDays++;
                day.students.forEach(student => {
                    totalStudents.add(student.name);
                    if (student.reciteType === 'جديد') {
                        totalPages += student.pages;
                    }
                });
            }
        });
        
        savedAbsences.forEach(absenceData => {
            if (absenceData.date >= startDate && absenceData.date <= endDate) {
                totalAbsences += absenceData.absences.length;
            }
        });
        
        return {
            totalStudents: totalStudents.size,
            totalPages,
            totalAbsences,
            totalDays,
            averagePagesPerDay: totalDays > 0 ? (totalPages / totalDays).toFixed(2) : 0,
            averageStudentsPerDay: totalDays > 0 ? (totalStudents.size / totalDays).toFixed(2) : 0
        };
    }
    
    generateStudentDetails(startDate, endDate) {
        const studentStats = {};
        
        savedDays.forEach(day => {
            if (day.date >= startDate && day.date <= endDate) {
                day.students.forEach(student => {
                    if (!studentStats[student.name]) {
                        studentStats[student.name] = {
                            attendanceDays: 0,
                            totalPages: 0,
                            newPages: 0,
                            grades: [],
                            absences: 0
                        };
                    }
                    
                    studentStats[student.name].attendanceDays++;
                    studentStats[student.name].totalPages += student.pages;
                    if (student.reciteType === 'جديد') {
                        studentStats[student.name].newPages += student.pages;
                    }
                    studentStats[student.name].grades.push(student.grade);
                });
            }
        });
        
        savedAbsences.forEach(absenceData => {
            if (absenceData.date >= startDate && absenceData.date <= endDate) {
                absenceData.absences.forEach(absence => {
                    if (!studentStats[absence.name]) {
                        studentStats[absence.name] = {
                            attendanceDays: 0,
                            totalPages: 0,
                            newPages: 0,
                            grades: [],
                            absences: 0
                        };
                    }
                    studentStats[absence.name].absences++;
                });
            }
        });
        
        return studentStats;
    }
    
    generateChartData(startDate, endDate) {
        const dailyProgress = {};
        const gradeDistribution = { 'ممتاز': 0, 'جيد جداً': 0, 'جيد': 0, 'ضعيف': 0 };
        
        savedDays.forEach(day => {
            if (day.date >= startDate && day.date <= endDate) {
                dailyProgress[day.date] = day.totalPages || 0;
                day.students.forEach(student => {
                    gradeDistribution[student.grade]++;
                });
            }
        });
        
        return { dailyProgress, gradeDistribution };
    }
    
    generateRecommendations(startDate, endDate) {
        const recommendations = [];
        const studentDetails = this.generateStudentDetails(startDate, endDate);
        
        Object.keys(studentDetails).forEach(name => {
            const student = studentDetails[name];
            
            if (student.absences > 3) {
                recommendations.push({
                    type: 'تحذير',
                    student: name,
                    message: `الطالب ${name} لديه ${student.absences} أيام غياب`
                });
            }
            
            if (student.newPages < 10) {
                recommendations.push({
                    type: 'تحسين',
                    student: name,
                    message: `الطالب ${name} يحتاج لزيادة عدد الصفحات الجديدة`
                });
            }
            
            const averageGrade = this.calculateAverageGrade(student.grades);
            if (averageGrade < 2) {
                recommendations.push({
                    type: 'دعم',
                    student: name,
                    message: `الطالب ${name} يحتاج لدعم إضافي في التسميع`
                });
            }
        });
        
        return recommendations;
    }
    
    calculateAverageGrade(grades) {
        if (grades.length === 0) return 0;
        
        const gradeValues = { 'ممتاز': 4, 'جيد جداً': 3, 'جيد': 2, 'ضعيف': 1 };
        const sum = grades.reduce((total, grade) => total + (gradeValues[grade] || 0), 0);
        return sum / grades.length;
    }
    
    exportReport(report, format = 'html') {
        switch (format) {
            case 'html':
                this.exportHTMLReport(report);
                break;
            case 'pdf':
                this.exportPDFReport(report);
                break;
            case 'excel':
                this.exportExcelReport(report);
                break;
        }
    }
    
    exportHTMLReport(report) {
        const html = this.generateHTMLReport(report);
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `تقرير_مفصل_${new Date().toISOString().split('T')[0]}.html`;
        a.click();
        URL.revokeObjectURL(url);
    }
    
    generateHTMLReport(report) {
        return `
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>تقرير مفصل - نظام متابعة الطلاب</title>
                <style>
                    body { font-family: 'Arial', sans-serif; margin: 20px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .summary { background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
                    .student-details { margin-bottom: 20px; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                    th, td { border: 1px solid #ddd; padding: 10px; text-align: center; }
                    th { background: #007bff; color: white; }
                    .recommendations { background: #fff3cd; padding: 15px; border-radius: 10px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>تقرير مفصل - نظام متابعة الطلاب</h1>
                    <p>الفترة: من ${formatDate(report.period.start)} إلى ${formatDate(report.period.end)}</p>
                </div>
                
                <div class="summary">
                    <h2>ملخص الفترة</h2>
                    <p>إجمالي الطلاب: ${report.summary.totalStudents}</p>
                    <p>إجمالي الصفحات: ${report.summary.totalPages}</p>
                    <p>إجمالي أيام الغياب: ${report.summary.totalAbsences}</p>
                    <p>متوسط الصفحات يومياً: ${report.summary.averagePagesPerDay}</p>
                </div>
                
                <div class="student-details">
                    <h2>تفاصيل الطلاب</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>اسم الطالب</th>
                                <th>أيام الحضور</th>
                                <th>إجمالي الصفحات</th>
                                <th>الصفحات الجديدة</th>
                                <th>أيام الغياب</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${Object.keys(report.studentDetails).map(name => `
                                <tr>
                                    <td>${name}</td>
                                    <td>${report.studentDetails[name].attendanceDays}</td>
                                    <td>${report.studentDetails[name].totalPages}</td>
                                    <td>${report.studentDetails[name].newPages}</td>
                                    <td>${report.studentDetails[name].absences}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                <div class="recommendations">
                    <h2>التوصيات</h2>
                    ${report.recommendations.map(rec => `
                        <p><strong>${rec.type}:</strong> ${rec.message}</p>
                    `).join('')}
                </div>
            </body>
            </html>
        `;
    }
}

// نظام النسخ الاحتياطي التلقائي
class BackupSystem {
    constructor() {
        this.autoBackupInterval = null;
        this.init();
    }
    
    init() {
        if (APP_CONFIG.autoSave) {
            this.startAutoBackup();
        }
    }
    
    startAutoBackup() {
        // نسخ احتياطي كل 30 دقيقة
        this.autoBackupInterval = setInterval(() => {
            this.createBackup();
        }, 30 * 60 * 1000);
    }
    
    stopAutoBackup() {
        if (this.autoBackupInterval) {
            clearInterval(this.autoBackupInterval);
            this.autoBackupInterval = null;
        }
    }
    
    createBackup() {
        const backupData = {
            timestamp: new Date().toISOString(),
            version: APP_CONFIG.version,
            data: {
                students,
                absences,
                savedDays,
                savedAbsences,
                studentNames,
                studentInfoList
            }
        };
        
        localStorage.setItem('autoBackup', JSON.stringify(backupData));
        console.log('تم إنشاء نسخة احتياطية تلقائية');
    }
    
    restoreFromBackup() {
        const backup = localStorage.getItem('autoBackup');
        if (!backup) {
            notifications.show('لا توجد نسخة احتياطية متاحة', 'warning');
            return false;
        }
        
        try {
            const backupData = JSON.parse(backup);
            
            if (confirm(`هل تريد استعادة النسخة الاحتياطية من ${formatDate(backupData.timestamp)}؟`)) {
                students = backupData.data.students || [];
                absences = backupData.data.absences || [];
                savedDays = backupData.data.savedDays || [];
                savedAbsences = backupData.data.savedAbsences || [];
                studentNames = backupData.data.studentNames || [];
                studentInfoList = backupData.data.studentInfoList || [];
                
                saveToLocalStorage();
                updateAllTables();
                updateAllDropdowns();
                
                notifications.show('تم استعادة النسخة الاحتياطية بنجاح', 'success');
                return true;
            }
        } catch (error) {
            notifications.show('خطأ في استعادة النسخة الاحتياطية', 'error');
            return false;
        }
        
        return false;
    }
}

// تهيئة الأنظمة المتقدمة
const searchSystem = new SearchSystem();
const reportSystem = new ReportSystem();
const backupSystem = new BackupSystem();

// إضافة أزرار الميزات المتقدمة
function addAdvancedButtons() {
    const advancedButtonsHTML = `
        <div class="advanced-features-bar">
            <div class="container">
                <div class="row">
                    <div class="col-12">
                        <div class="btn-group" role="group">
                            <button class="btn btn-outline-info" onclick="generateDetailedReport()">
                                <i class="fas fa-file-alt"></i> تقرير مفصل
                            </button>
                            <button class="btn btn-outline-success" onclick="exportAllData()">
                                <i class="fas fa-download"></i> تصدير البيانات
                            </button>
                            <button class="btn btn-outline-warning" onclick="backupSystem.createBackup()">
                                <i class="fas fa-save"></i> نسخة احتياطية
                            </button>
                            <button class="btn btn-outline-danger" onclick="backupSystem.restoreFromBackup()">
                                <i class="fas fa-undo"></i> استعادة
                            </button>
                            <input type="file" id="importFile" accept=".json" style="display: none;" onchange="importData(event)">
                            <button class="btn btn-outline-primary" onclick="document.getElementById('importFile').click()">
                                <i class="fas fa-upload"></i> استيراد
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    const navSection = document.querySelector('.nav-section');
    if (navSection) {
        navSection.insertAdjacentHTML('afterend', advancedButtonsHTML);
    }
}

// وظيفة توليد التقرير المفصل
function generateDetailedReport() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    
    if (!startDate || !endDate) {
        notifications.show('يرجى تحديد المدة الزمنية أولاً', 'warning');
        return;
    }
    
    const report = reportSystem.generateDetailedReport(startDate, endDate);
    reportSystem.exportReport(report, 'html');
    notifications.show('تم توليد التقرير المفصل بنجاح', 'success');
}

// تحسين وظيفة showAlert لاستخدام نظام الإشعارات الجديد
function showAlert(message, type = 'info') {
    notifications.show(message, type);
}

// تهيئة الميزات المتقدمة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        addAdvancedButtons();
    }, 1000);
});

// إضافة CSS للميزات المتقدمة
const advancedCSS = `
    .notification-container {
        position: fixed;
        top: 20px;
        left: 20px;
        z-index: 9999;
        max-width: 400px;
    }
    
    .notification {
        background: white;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        margin-bottom: 10px;
        transform: translateX(-100%);
        opacity: 0;
        transition: all 0.3s ease;
    }
    
    .notification.show {
        transform: translateX(0);
        opacity: 1;
    }
    
    .notification-content {
        padding: 15px;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .notification-success {
        border-right: 4px solid #28a745;
    }
    
    .notification-error {
        border-right: 4px solid #dc3545;
    }
    
    .notification-warning {
        border-right: 4px solid #ffc107;
    }
    
    .notification-info {
        border-right: 4px solid #17a2b8;
    }
    
    .notification-close {
        background: none;
        border: none;
        margin-right: auto;
        cursor: pointer;
        opacity: 0.5;
    }
    
    .notification-close:hover {
        opacity: 1;
    }
    
    .search-container {
        background: rgba(255,255,255,0.1);
        padding: 15px;
        border-radius: 15px;
        backdrop-filter: blur(10px);
    }
    
    .search-box {
        display: flex;
        gap: 10px;
        margin-bottom: 15px;
    }
    
    .search-filters {
        display: flex;
        gap: 10px;
        margin-bottom: 15px;
        flex-wrap: wrap;
    }
    
    .search-results {
        display: none;
        background: white;
        border-radius: 10px;
        padding: 15px;
        max-height: 300px;
        overflow-y: auto;
    }
    
    .search-result-item {
        padding: 10px;
        border-bottom: 1px solid #eee;
        cursor: pointer;
        transition: background 0.3s ease;
    }
    
    .search-result-item:hover {
        background: #f8f9fa;
    }
    
    .result-type {
        font-weight: bold;
        color: #007bff;
        font-size: 12px;
    }
    
    .result-content {
        margin: 5px 0;
    }
    
    .result-date {
        font-size: 11px;
        color: #6c757d;
    }
    
    .advanced-features-bar {
        background: rgba(255,255,255,0.9);
        padding: 10px 0;
        border-bottom: 1px solid #dee2e6;
    }
    
    .advanced-features-bar .btn {
        margin: 0 5px;
    }
    
    @media (max-width: 768px) {
        .search-filters {
            flex-direction: column;
        }
        
        .advanced-features-bar .btn-group {
            flex-direction: column;
            width: 100%;
        }
        
        .advanced-features-bar .btn {
            margin: 2px 0;
        }
    }
`;

// إضافة CSS للميزات المتقدمة
const styleSheet = document.createElement('style');
styleSheet.textContent = advancedCSS;
document.head.appendChild(styleSheet);
