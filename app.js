// ===== تهيئة Firebase =====

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBVtR-YEJPfTONmLO3oRv6dELMHDzfc-B8",
  authDomain: "just4just-jo.firebaseapp.com",
  projectId: "just4just-jo",
  storageBucket: "just4just-jo.firebasestorage.app",
  messagingSenderId: "591566956711",
  appId: "1:591566956711:web:f22f7943d2a72631a85382"
};
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js').then(reg => {
        reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    // إظهار إشعار للمستخدم
                    // ...
                }
            });
        });
    });

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
            refreshing = true;
            window.location.reload();
        }
    });
}
// تهيئة Firebase بشكل عالمي
let firebaseApp;
let firebaseInitialized = false;

function initializeFirebase() {
    try {
        if (typeof firebase === 'undefined') {
            console.error('Firebase SDK لم يتم تحميله');
            return false;
        }

        if (!firebase.apps.length) {
            firebaseApp = firebase.initializeApp(firebaseConfig);
            console.log('✅ Firebase تم التهيئة بنجاح');
        } else {
            firebaseApp = firebase.app();
            console.log('✅ Firebase موجود بالفعل');
        }
        
        firebaseInitialized = true;
        return true;
    } catch (error) {
        console.error('❌ خطأ في تهيئة Firebase:', error);
        return false;
    }
}
// إدارة تحديث Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js').then(reg => {
        reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    // إظهار إشعار للمستخدم
                    const updateNotif = document.createElement('div');
                    updateNotif.id = 'update-notification';
                    updateNotif.style.cssText = `
                        position: fixed;
                        bottom: 20px;
                        left: 20px;
                        background: #4A6CF7;
                        color: white;
                        padding: 14px 28px;
                        border-radius: 50px;
                        font-family: 'Cairo', sans-serif;
                        font-weight: 600;
                        box-shadow: 0 8px 20px rgba(74,108,247,0.3);
                        z-index: 9999;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        transition: all 0.3s;
                        border: none;
                        font-size: 15px;
                    `;
                    updateNotif.innerHTML = '<i class="fas fa-download"></i> تحديث متاح! اضغط للتحديث';
                    updateNotif.onclick = () => {
                        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                    };
                    document.body.appendChild(updateNotif);
                }
            });
        });
    });

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
            refreshing = true;
            window.location.reload();
        }
    });
}

// ===== دالة تهيئة الثيم الموحدة =====
function initTheme() {
    if (window.themeInitialized) return;
    window.themeInitialized = true;

    console.log('initTheme تم استدعاؤها في:', window.location.pathname);

    // تطبيق الثيم المحفوظ فوراً
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }

    const themeToggle = document.querySelector('.theme-toggle');
    if (!themeToggle) {
        console.warn('⚠️ عنصر theme-toggle غير موجود');
        return;
    }

    // تحديث الأيقونة حسب الثيم المحفوظ
    const icon = themeToggle.querySelector('i');
    if (icon) {
        icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    // إزالة أي مستمع سابق (لتجنب التكرار)
    if (themeToggle._clickHandler) {
        themeToggle.removeEventListener('click', themeToggle._clickHandler);
    }

    // تعريف المستمع الجديد
    const clickHandler = function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('✅ تم النقر على زر الثيم');
        
        document.body.classList.toggle('dark-theme');
        
        // إعادة البحث عن الأيقونة داخل الزر (لأن DOM قد يتغير)
        const icon = this.querySelector('i');
        if (icon) {
            const isDark = document.body.classList.contains('dark-theme');
            icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
        }
        
        localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
    };

    // حفظ المستمع وإضافته
    themeToggle._clickHandler = clickHandler;
    themeToggle.addEventListener('click', clickHandler);
}

// ===== فئات التطبيق =====

// دالة لتفعيل القوائم المنسدلة على الجوال - باستخدام event delegation
function initMobileDropdowns() {
    const isMobile = window.innerWidth <= 768;
    if (!isMobile) return;

    // استخدام event delegation على مستوى document.body
    document.body.addEventListener('click', function(e) {
        // البحث عن العنصر الذي تم النقر عليه إذا كان هو زر القائمة أو بداخله
        const toggle = e.target.closest('.nav-dropdown > .dropdown-toggle');
        if (toggle) {
            e.preventDefault();
            e.stopPropagation();
            
            const dropdown = toggle.closest('.nav-dropdown');
            const menu = dropdown.querySelector('.dropdown-menu');
            
            // إغلاق جميع القوائم الأخرى المفتوحة
            document.querySelectorAll('.nav-dropdown .dropdown-menu.show').forEach(m => {
                if (m !== menu) m.classList.remove('show');
            });
            
            // فتح/إغلاق القائمة الحالية
            menu.classList.toggle('show');
        }
    });

    // إغلاق القوائم عند النقر خارج أي قائمة
    document.body.addEventListener('click', function(e) {
        if (!e.target.closest('.nav-dropdown')) {
            document.querySelectorAll('.nav-dropdown .dropdown-menu.show').forEach(menu => {
                menu.classList.remove('show');
            });
        }
    });
}

// فئة التطبيق الرئيسية
class Just4JustApp {
    constructor() {
        this.db = null;
        this.auth = null;
        this.currentUser = null;
        this.subjects = [];
        this.files = [];
        this.featuredFiles = [];
        
        this.init();
    }

    // ========== دالة الإحصائيات الجديدة (بدون رسوم بيانية، مع عدادات حقيقية) ==========
    async loadStatsTab(container) {
        try {
            if (!await this.ensureFirebaseConnection()) {
                container.innerHTML = '<div class="error-state">تعذر الاتصال بقاعدة البيانات</div>';
                return;
            }

            // ===== جلب البيانات الأساسية =====
            const subjectsCount = await this.getCollectionCount('subjects');
            const filesCount = await this.getCollectionCount('files');
            const totalDownloads = await this.getTotalDownloads();
            const featuredCount = await this.getFeaturedCount();

            // ===== إجمالي المشاهدات من المواد والملفات =====
            const totalViews = await this.getTotalViews();

            // ===== المشاهدات الشهرية والسنوية من مجموعة pageViews =====
            const monthlyViews = await this.getMonthlyViews();
            const yearlyViews = await this.getYearlyViews();

            // ===== آخر 10 ملفات مرفوعة =====
            const recentFilesSnapshot = await this.db.collection('files')
                .orderBy('createdAt', 'desc')
                .limit(10)
                .get();
            const recentFiles = recentFilesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            // ===== التاريخ الحالي للعرض =====
            const currentDate = new Date().toLocaleDateString('ar-EG', {
                year: 'numeric', month: 'long', day: 'numeric'
            });

            // ===== نمط CSS مضمن لضمان التنسيق =====
            const style = `
                <style>
                    .stats-dashboard { padding: 24px; font-family: 'Cairo', sans-serif; }
                    .stats-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
                    .stats-title { font-size: 28px; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 12px; }
                    .stats-title i { color: #4A6CF7; }
                    .stats-date { background: rgba(74,108,247,0.1); padding: 8px 16px; border-radius: 40px; color: #4A6CF7; font-weight: 500; display: flex; align-items: center; gap: 8px; }
                    .refresh-btn { background: none; border: 1px solid #e2e8f0; border-radius: 40px; padding: 8px 16px; color: #4a5568; cursor: pointer; transition: all 0.3s; }
                    .refresh-btn:hover { background: #4A6CF7; color: white; border-color: #4A6CF7; }

                    /* بطاقات المؤشرات الرئيسية */
                    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin-bottom: 32px; }
                    .stat-card { background: white; border-radius: 20px; padding: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.03); display: flex; align-items: center; justify-content: space-between; transition: all 0.3s; border: 1px solid rgba(0,0,0,0.02); }
                    .stat-card:hover { transform: translateY(-5px); box-shadow: 0 20px 40px rgba(74,108,247,0.1); }
                    .stat-info h4 { font-size: 14px; color: #718096; margin-bottom: 8px; font-weight: 500; }
                    .stat-number { font-size: 32px; font-weight: 800; color: #1a202c; line-height: 1; }
                    .stat-icon { width: 60px; height: 60px; background: linear-gradient(135deg, #4A6CF7 0%, #6C63FF 100%); border-radius: 18px; display: flex; align-items: center; justify-content: center; color: white; font-size: 28px; }

                    /* تخطيط العمودين */
                    .two-columns { display: grid; grid-template-columns: 1.2fr 1.8fr; gap: 24px; margin-bottom: 32px; }

                    /* قائمة الملفات الحديثة */
                    .recent-files { background: white; border-radius: 24px; padding: 24px; box-shadow: 0 5px 20px rgba(0,0,0,0.02); }
                    .files-scroll { max-height: 320px; overflow-y: auto; padding-left: 8px; }
                    .file-item { display: flex; align-items: center; padding: 16px; border-bottom: 1px solid #edf2f7; transition: background 0.2s; }
                    .file-item:hover { background: #f7fafc; border-radius: 12px; }
                    .file-icon { width: 48px; height: 48px; background: #f1f5f9; border-radius: 14px; display: flex; align-items: center; justify-content: center; color: #4A6CF7; font-size: 20px; margin-left: 16px; }
                    .file-details { flex: 1; }
                    .file-name { font-weight: 600; color: #1a202c; margin-bottom: 6px; }
                    .file-meta { display: flex; gap: 16px; font-size: 12px; color: #718096; }
                    .file-downloads { background: #e6fffa; color: #319795; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }

                    /* بطاقة إحصائيات المشاهدات */
                    .views-card { background: white; border-radius: 24px; padding: 24px; box-shadow: 0 5px 20px rgba(0,0,0,0.02); height: fit-content; }
                    .views-header { display: flex; align-items: center; gap: 12px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #edf2f7; }
                    .views-header i { font-size: 24px; color: #4A6CF7; background: rgba(74,108,247,0.1); padding: 12px; border-radius: 16px; }
                    .views-header h3 { font-size: 18px; font-weight: 700; color: #1a202c; margin: 0; }
                    .views-stats { display: flex; flex-direction: column; gap: 20px; }
                    .views-stat-item { display: flex; align-items: center; justify-content: space-between; }
                    .views-stat-label { display: flex; align-items: center; gap: 10px; color: #4a5568; font-weight: 500; }
                    .views-stat-label i { width: 20px; color: #4A6CF7; }
                    .views-stat-value { font-size: 24px; font-weight: 800; color: #1a202c; }
                    .views-note { margin-top: 16px; padding: 12px; background: #fef3c7; border-radius: 12px; color: #b7791f; font-size: 13px; display: flex; align-items: center; gap: 8px; }

                    /* بطاقات الملخص السفلي */
                    .summary-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
                    .summary-item { background: white; border-radius: 20px; padding: 20px; display: flex; align-items: center; gap: 16px; border: 1px solid #f1f5f9; }
                    .summary-icon { width: 48px; height: 48px; background: #fef3c7; border-radius: 16px; display: flex; align-items: center; justify-content: center; color: #d69e2e; font-size: 20px; }
                    .summary-content h5 { font-size: 14px; color: #718096; margin-bottom: 6px; }
                    .summary-value { font-size: 24px; font-weight: 700; color: #1a202c; }

                    /* الوضع الليلي */
                    .dark-theme .stat-card,
                    .dark-theme .recent-files,
                    .dark-theme .views-card,
                    .dark-theme .summary-item { background: #2d3748; border-color: #4a5568; }
                    .dark-theme .stat-number,
                    .dark-theme .file-name,
                    .dark-theme .views-header h3,
                    .dark-theme .views-stat-value,
                    .dark-theme .summary-value { color: #f7fafc; }
                    .dark-theme .stats-date { background: rgba(74,108,247,0.2); color: #a0b4ff; }
                    .dark-theme .file-icon { background: #1a202c; }
                </style>
            `;

            const html = style + `
                <div class="stats-dashboard">
                    <!-- الهيدر -->
                    <div class="stats-header">
                        <div class="stats-title">
                            <i class="fas fa-chart-line"></i>
                            لوحة الإحصائيات
                        </div>
                        <div style="display: flex; gap: 12px;">
                            <span class="stats-date">
                                <i class="fas fa-calendar-alt"></i> ${currentDate}
                            </span>
                            <button class="refresh-btn" onclick="app.loadStatsTab(document.getElementById('dashboardMain'))">
                                <i class="fas fa-sync-alt"></i> تحديث
                            </button>
                        </div>
                    </div>

                    <!-- بطاقات المؤشرات الرئيسية -->
                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-info">
                                <h4>إجمالي المواد</h4>
                                <div class="stat-number">${subjectsCount}</div>
                            </div>
                            <div class="stat-icon" style="background: linear-gradient(145deg, #4A6CF7, #6C63FF);">
                                <i class="fas fa-book"></i>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-info">
                                <h4>إجمالي الملفات</h4>
                                <div class="stat-number">${filesCount}</div>
                            </div>
                            <div class="stat-icon" style="background: linear-gradient(145deg, #FF6B6B, #EE5A5A);">
                                <i class="fas fa-file-alt"></i>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-info">
                                <h4>إجمالي التحميلات</h4>
                                <div class="stat-number">${totalDownloads}</div>
                            </div>
                            <div class="stat-icon" style="background: linear-gradient(145deg, #2ECC71, #27AE60);">
                                <i class="fas fa-download"></i>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-info">
                                <h4>ملفات مميزة</h4>
                                <div class="stat-number">${featuredCount}</div>
                            </div>
                            <div class="stat-icon" style="background: linear-gradient(145deg, #F39C12, #E67E22);">
                                <i class="fas fa-star"></i>
                            </div>
                        </div>
                    </div>

                    <!-- المحتوى الرئيسي: عمودين -->
                    <div class="two-columns">
                        <!-- العمود الأيمن: قائمة الملفات الحديثة -->
                        <div class="recent-files">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                                <h3 style="font-size: 18px; font-weight: 700; color: #1a202c; display: flex; align-items: center; gap: 8px;">
                                    <i class="fas fa-clock" style="color: #4A6CF7;"></i>
                                    آخر الملفات المرفوعة
                                </h3>
                                <span style="background: #e2e8f0; padding: 4px 12px; border-radius: 20px; font-size: 12px;">
                                    ${recentFiles.length} ملف
                                </span>
                            </div>
                            <div class="files-scroll">
                                ${recentFiles.length ? recentFiles.map(file => `
                                    <div class="file-item">
                                        <div class="file-icon">
                                            <i class="fas ${this.getFileIcon(file.type)}"></i>
                                        </div>
                                        <div class="file-details">
                                            <div class="file-name">${file.name}</div>
                                            <div class="file-meta">
                                                <span><i class="fas fa-book"></i> ${file.subject}</span>
                                                <span><i class="fas fa-calendar"></i> ${this.formatDate(file.createdAt)}</span>
                                            </div>
                                        </div>
                                        <span class="file-downloads">
                                            <i class="fas fa-download"></i> ${file.downloads || 0}
                                        </span>
                                    </div>
                                `).join('') : '<p style="text-align: center; color: #a0aec0; padding: 40px;">لا توجد ملفات مرفوعة بعد</p>'}
                            </div>
                        </div>

                        <!-- العمود الأيسر: إحصائيات المشاهدات -->
                        <div class="views-card">
                            <div class="views-header">
                                <i class="fas fa-eye"></i>
                                <h3>إحصائيات المشاهدات</h3>
                            </div>
                            <div class="views-stats">
                                <div class="views-stat-item">
                                    <span class="views-stat-label">
                                        <i class="fas fa-globe"></i>
                                        إجمالي المشاهدات
                                    </span>
                                    <span class="views-stat-value">${totalViews}</span>
                                </div>
                                <div class="views-stat-item">
                                    <span class="views-stat-label">
                                        <i class="fas fa-calendar-alt"></i>
                                        مشاهدات هذا الشهر
                                    </span>
                                    <span class="views-stat-value">${monthlyViews}</span>
                                </div>
                                <div class="views-stat-item">
                                    <span class="views-stat-label">
                                        <i class="fas fa-calendar"></i>
                                        مشاهدات هذه السنة
                                    </span>
                                    <span class="views-stat-value">${yearlyViews}</span>
                                </div>
                            </div>
                            <div class="views-note">
                                <i class="fas fa-info-circle"></i>
                                يتم تسجيل كل مشاهدة لصفحات المواد تلقائياً
                            </div>
                        </div>
                    </div>

                    <!-- بطاقات الملخص السفلي -->
                    <div class="summary-cards">
                        <div class="summary-item">
                            <div class="summary-icon"><i class="fas fa-chart-line"></i></div>
                            <div class="summary-content">
                                <h5>متوسط التحميلات لكل ملف</h5>
                                <div class="summary-value">${filesCount ? (totalDownloads / filesCount).toFixed(1) : 0}</div>
                            </div>
                        </div>
                        <div class="summary-item">
                            <div class="summary-icon" style="background: #e9d8fd; color: #6b46c1;"><i class="fas fa-cubes"></i></div>
                            <div class="summary-content">
                                <h5>متوسط الملفات لكل مادة</h5>
                                <div class="summary-value">${subjectsCount ? (filesCount / subjectsCount).toFixed(1) : 0}</div>
                            </div>
                        </div>
                        <div class="summary-item">
                            <div class="summary-icon" style="background: #fed7d7; color: #c53030;"><i class="fas fa-percent"></i></div>
                            <div class="summary-content">
                                <h5>نسبة الملفات المميزة</h5>
                                <div class="summary-value">${filesCount ? ((featuredCount / filesCount) * 100).toFixed(1) : 0}%</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            container.innerHTML = html;

        } catch (error) {
            console.error('❌ خطأ في تحميل الإحصائيات:', error);
            container.innerHTML = `<div class="error-state">خطأ في تحميل الإحصائيات: ${error.message}</div>`;
        }
    }

    // ========== دوال تتبع المشاهدات ==========
    async trackPageView(type, id) {
        try {
            if (!this.db) await this.ensureFirebaseConnection();
            if (!this.db) return;
            
            await this.db.collection('pageViews').add({
                type: type,           // 'subject', 'file', 'home', etc.
                itemId: id,
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                userAgent: navigator.userAgent,
                page: window.location.pathname
            });
        } catch (error) {
            console.error('❌ خطأ في تسجيل المشاهدة:', error);
        }
    }

    async getMonthlyViews() {
        try {
            if (!this.db) return 0;
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
            
            const snapshot = await this.db.collection('pageViews')
                .where('timestamp', '>=', startOfMonth)
                .where('timestamp', '<=', endOfMonth)
                .get();
            return snapshot.size;
        } catch (error) {
            console.error('❌ خطأ في حساب مشاهدات الشهر:', error);
            return 0;
        }
    }

    async getYearlyViews() {
        try {
            if (!this.db) return 0;
            const now = new Date();
            const startOfYear = new Date(now.getFullYear(), 0, 1);
            const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59);
            
            const snapshot = await this.db.collection('pageViews')
                .where('timestamp', '>=', startOfYear)
                .where('timestamp', '<=', endOfYear)
                .get();
            return snapshot.size;
        } catch (error) {
            console.error('❌ خطأ في حساب مشاهدات السنة:', error);
            return 0;
        }
    }

    async getTotalViews() {
        try {
            if (!this.db) return 0;
            let total = 0;

            // مشاهدات المواد
            const subjectsSnap = await this.db.collection('subjects').get();
            subjectsSnap.forEach(doc => total += (doc.data().views || 0));

            // مشاهدات الملفات (إن وجدت)
            const filesSnap = await this.db.collection('files').get();
            filesSnap.forEach(doc => total += (doc.data().views || 0));

            return total;
        } catch (error) {
            console.error('❌ خطأ في حساب إجمالي المشاهدات:', error);
            return 0;
        }
    }

    // ========== دوال إضافية للتطبيق ==========
    async init() {
        // تهيئة الصفحة الرئيسية
        window.addEventListener('load', () => {
            setTimeout(() => {
                const preloader = document.querySelector('.preloader');
                if (preloader) {
                    preloader.classList.add('hidden');
                }
            }, 1000);
        });

        await this.initializeFirebase();
        
        if (this.isHomePage()) {
            this.initSite();
            await this.loadData();
        } else if (this.isAdminPage()) {
            this.initAdminDashboard();
        }
    }

    isHomePage() {
        return !document.querySelector('.gpa-container') && 
               !document.querySelector('.login-container') && 
               !document.querySelector('.subject-container');
    }

    isAdminPage() {
        return !!document.querySelector('.login-container');
    }

    async initializeFirebase() {
        if (!firebaseInitialized) {
            const success = initializeFirebase();
            if (!success) {
                console.log('⏳ محاولة إعادة تهيئة Firebase...');
                await new Promise(resolve => setTimeout(resolve, 1000));
                return initializeFirebase();
            }
        }
        
        try {
            if (firebase && firebase.apps && firebase.apps.length > 0) {
                this.db = firebase.firestore();
                this.auth = firebase.auth();
                console.log('✅ Firebase متصل بنجاح');
                return true;
            }
            return false;
        } catch (error) {
            console.error('❌ خطأ في الاتصال بـ Firebase:', error);
            return false;
        }
    }

    async ensureFirebaseConnection() {
        if (!this.db) {
            const connected = await this.initializeFirebase();
            if (!connected) {
                this.showNotification('تعذر الاتصال بقاعدة البيانات. تأكد من اتصال الإنترنت.', 'error');
                return false;
            }
        }
        return true;
    }

    initSite() {
        this.initMenu();
        this.initScrollAnimations();
        this.initEvents();
        this.initCounters();
        this.initTyping();
        this.initBackToTop();
        initTheme(); // تهيئة الثيم
    }

    initMenu() {
        const menuToggle = document.querySelector('.menu-toggle');
        const navMenu = document.querySelector('.nav-menu');

        if (!menuToggle || !navMenu) return;

        // إزالة المستمع القديم إن وجد (لتجنب التكرار)
        const newToggle = menuToggle.cloneNode(true);
        menuToggle.parentNode.replaceChild(newToggle, menuToggle);

        newToggle.addEventListener('click', function toggleHandler(e) {
            e.preventDefault();
            e.stopPropagation();
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });

        // إغلاق المنيو عند النقر على أي رابط
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                newToggle.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        document.querySelectorAll('.animate-on-scroll').forEach(element => {
            observer.observe(element);
        });
        
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.navbar');
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    initEvents() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            this.filterSubjects(btn.dataset.filter);
        });
    });
    
    // ❌ تم حذف مستمع الثيم من هنا (كان موجوداً سابقاً)
    
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        const themeToggle = document.querySelector('.theme-toggle i');
        if (themeToggle) themeToggle.className = 'fas fa-sun';
    }
}

    initCounters() {
        const counters = document.querySelectorAll('.stat-number');
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-count');
            if (target > 0) {
                this.animateCounter(counter, target);
            }
        });
    }

    animateCounter(element, target) {
        let count = 0;
        const increment = target / 100;
        const duration = 1500;
        const steps = 100;
        const stepDuration = duration / steps;
        
        const timer = setInterval(() => {
            count += increment;
            if (count >= target) {
                count = target;
                clearInterval(timer);
            }
            element.textContent = Math.ceil(count).toLocaleString();
        }, stepDuration);
    }

    initTyping() {
        const typingText = document.querySelector('.typing-text');
        if (!typingText) return;
        
        const texts = [
            'just4just-JO التعليمية',
            'المعرفة للجميع',
            'التعليم مجاناً',
            'منصة الطلاب'
        ];
        
        let textIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        
        function type() {
            const currentText = texts[textIndex];
            
            if (isDeleting) {
                typingText.textContent = currentText.substring(0, charIndex - 1);
                charIndex--;
            } else {
                typingText.textContent = currentText.substring(0, charIndex + 1);
                charIndex++;
            }
            
            if (!isDeleting && charIndex === currentText.length) {
                isDeleting = true;
                setTimeout(type, 2000);
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                textIndex = (textIndex + 1) % texts.length;
                setTimeout(type, 500);
            } else {
                setTimeout(type, isDeleting ? 50 : 100);
            }
        }
        
        setTimeout(type, 1000);
    }

    initBackToTop() {
        const backBtn = document.querySelector('.back-to-top');
        
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backBtn.classList.add('visible');
            } else {
                backBtn.classList.remove('visible');
            }
        });
        
        backBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    async loadData() {
        try {
            if (!this.db) {
                console.log('⏳ انتظار تهيئة Firebase...');
                await this.ensureFirebaseConnection();
            }
            
            const subjectsSnapshot = await this.db.collection('subjects').get();
            this.subjects = subjectsSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            this.renderSubjects();
            this.renderUniversitySubjects();
            this.renderNavDropdowns(); // <-- ملء القوائم المنسدلة في شريط التنقل
            
            const filesSnapshot = await this.db.collection('files')
                .orderBy('createdAt', 'desc')
                .limit(8)
                .get();
            
            this.files = filesSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            this.renderLatestFiles();
            
            const featuredSnapshot = await this.db.collection('files')
                .where('featured', '==', true)
                .limit(6)
                .get();
            
            this.featuredFiles = featuredSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            this.renderFeaturedFiles();
            
            this.updateStats();
            
        } catch (error) {
            console.error('❌ خطأ في تحميل البيانات:', error);
            this.showNotification('تعذر تحميل البيانات. يرجى المحاولة لاحقاً.', 'error');
        }
    }

    async updateStats() {
        const counters = document.querySelectorAll('.stat-number');
        if (!counters || counters.length === 0) {
            console.warn('⚠️ عناصر الإحصائيات غير موجودة في الصفحة');
            return;
        }

        try {
            if (!await this.ensureFirebaseConnection()) {
                this.setDefaultStats();
                return;
            }

            const subjectsCount = await this.getCollectionCount('subjects');
            const filesCount = await this.getCollectionCount('files');
            const totalDownloads = await this.getTotalDownloads();
            const totalUsers = await this.getCollectionCount('users') || 1200;

            if (counters[0]) {
                counters[0].setAttribute('data-count', subjectsCount);
                counters[0].textContent = '0';
                this.animateCounter(counters[0], subjectsCount);
            }
            if (counters[1]) {
                counters[1].setAttribute('data-count', filesCount);
                counters[1].textContent = '0';
                this.animateCounter(counters[1], filesCount);
            }
            if (counters[2]) {
                counters[2].setAttribute('data-count', totalDownloads);
                counters[2].textContent = '0';
                this.animateCounter(counters[2], totalDownloads);
            }
            if (counters[3]) {
                counters[3].setAttribute('data-count', totalUsers);
                counters[3].textContent = '0';
                this.animateCounter(counters[3], totalUsers);
            }
        } catch (error) {
            console.error('❌ خطأ في تحديث الإحصائيات:', error);
            this.setDefaultStats();
        }
    }

    setDefaultStats() {
        const counters = document.querySelectorAll('.stat-number');
        if (!counters.length) return;
        
        const defaults = [12, 85, 342, 210];
        counters.forEach((counter, index) => {
            if (index < defaults.length) {
                counter.setAttribute('data-count', defaults[index]);
                counter.textContent = '0';
                this.animateCounter(counter, defaults[index]);
            }
        });
        this.showNotification('يتم عرض بيانات تجريبية - تحقق من اتصال قاعدة البيانات', 'warning');
    }

    async getCollectionCount(collectionName) {
        try {
            if (!this.db) return 0;
            const snapshot = await this.db.collection(collectionName).get();
            return snapshot.size;
        } catch (error) {
            console.error(`❌ خطأ في عد ${collectionName}:`, error);
            return 0;
        }
    }

    async getTotalDownloads() {
        try {
            if (!this.db) return 0;
            let total = 0;
            const snapshot = await this.db.collection('files').get();
            snapshot.forEach(doc => {
                total += doc.data().downloads || 0;
            });
            return total;
        } catch (error) {
            console.error('❌ خطأ في حساب إجمالي التحميلات:', error);
            return 0;
        }
    }

    async getFeaturedCount() {
        try {
            if (!this.db) return 0;
            const snapshot = await this.db.collection('files')
                .where('featured', '==', true)
                .get();
            return snapshot.size;
        } catch (error) {
            console.error('❌ خطأ في عد الملفات المميزة:', error);
            return 0;
        }
    }

    renderSubjects() {
        const container = document.getElementById('subjectsGrid');
        if (!container) return;
        
        const generalSubjects = this.subjects.filter(subject => 
            subject.type === 'general' || !subject.type
        );
        
        container.innerHTML = generalSubjects.map(subject => `
            <a href="subject.html?id=${subject.id}" class="subject-card animate-on-scroll" data-category="${subject.category || 'all'}">
                <div class="subject-icon" style="background: ${subject.color || 'var(--primary)'}">
                    <i class="fas ${subject.icon || 'fa-book'}"></i>
                </div>
                <h3 class="subject-name">${subject.name}</h3>
                <p class="subject-description">${subject.description || 'مجموعة من الملفات التعليمية المتخصصة'}</p>
                <div class="subject-stats">
                    <div class="stat-item">
                        <span class="stat-count">${subject.fileCount || 0}</span>
                        <span class="stat-label">ملف</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-count">${subject.downloads || 0}</span>
                        <span class="stat-label">تحميل</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-count">${subject.views || 0}</span>
                        <span class="stat-label">مشاهدة</span>
                    </div>
                </div>
            </a>
        `).join('');
    }

    renderUniversitySubjects() {
        const compulsorySubjects = this.subjects.filter(s => s.type === 'university_compulsory');
        const electiveSubjects = this.subjects.filter(s => s.type === 'university_elective');

        this.fillSubjectTrack('compulsoryTrack', compulsorySubjects);
        this.fillSubjectTrack('electiveTrack', electiveSubjects);

        // تفعيل السلايدر
        this.initSubjectSlider('compulsory');
        this.initSubjectSlider('elective');
    }

    fillSubjectTrack(trackId, subjects) {
        const track = document.getElementById(trackId);
        if (!track) return;

        track.innerHTML = subjects.map(subject => `
            <a href="subject.html?id=${subject.id}" class="university-subject-item">
                <div class="subject-icon" style="background: ${subject.color || 'var(--primary)'}">
                    <i class="fas ${subject.icon || 'fa-book'}"></i>
                </div>
                <div class="subject-info">
                    <h4>${subject.name}</h4>
                    <p>${subject.description || 'مادة دراسية'}</p>
                </div>
            </a>
        `).join('');
    }

    initSubjectSlider(target) {
        const track = document.getElementById(`${target}Track`);
        const prevBtn = document.querySelector(`.prev-subject[data-target="${target}"]`);
        const nextBtn = document.querySelector(`.next-subject[data-target="${target}"]`);

        if (!track || !prevBtn || !nextBtn) return;

        const updateButtons = () => {
            const maxScroll = track.scrollWidth - track.clientWidth;
            prevBtn.disabled = track.scrollLeft <= 0;
            nextBtn.disabled = track.scrollLeft >= maxScroll - 1; // تسامح 1px
        };

        // مقدار التمرير بعرض عنصر تقريباً
        const scrollAmount = 260; // 250px عرض العنصر + 10px gap

        prevBtn.addEventListener('click', () => {
            track.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
            setTimeout(updateButtons, 300);
        });

        nextBtn.addEventListener('click', () => {
            track.scrollBy({ left: scrollAmount, behavior: 'smooth' });
            setTimeout(updateButtons, 300);
        });

        track.addEventListener('scroll', updateButtons);
        updateButtons(); // تحديث أولي
    }

    // دالة لملء قوائم التنقل المنسدلة (hover)
    renderNavDropdowns() {
        const compulsoryNav = document.getElementById('compulsoryNavMenu');
        const electiveNav = document.getElementById('electiveNavMenu');

        if (compulsoryNav) {
            const compulsorySubjects = this.subjects.filter(subject => subject.type === 'university_compulsory');
            compulsoryNav.innerHTML = compulsorySubjects.map(subject => `
                <a href="subject.html?id=${subject.id}" class="university-subject-item">
                    <div class="subject-icon" style="background: ${subject.color || 'var(--primary)'}">
                        <i class="fas ${subject.icon || 'fa-book'}"></i>
                    </div>
                    <div class="subject-info">
                        <h4>${subject.name}</h4>
                        <p>${subject.description || 'مادة إجباري جامعة'}</p>
                    </div>
                </a>
            `).join('');
        }

        if (electiveNav) {
            const electiveSubjects = this.subjects.filter(subject => subject.type === 'university_elective');
            electiveNav.innerHTML = electiveSubjects.map(subject => `
                <a href="subject.html?id=${subject.id}" class="university-subject-item">
                    <div class="subject-icon" style="background: ${subject.color || 'var(--primary)'}">
                        <i class="fas ${subject.icon || 'fa-book'}"></i>
                    </div>
                    <div class="subject-info">
                        <h4>${subject.name}</h4>
                        <p>${subject.description || 'مادة حرة'}</p>
                    </div>
                </a>
            `).join('');
        }
    }

    renderLatestFiles() {
        const container = document.getElementById('latestFiles');
        if (!container) return;
        
        container.innerHTML = this.files.map(file => `
            <div class="file-card animate-on-scroll">
                <div class="file-header">
                    <div class="file-icon">
                        <i class="fas ${this.getFileIcon(file.type)}"></i>
                    </div>
                    <div class="file-info">
                        <h3 class="file-name">${file.name}</h3>
                        <div class="file-meta">
                            <span><i class="fas fa-book"></i> ${file.subject}</span>
                            <span><i class="fas fa-calendar"></i> ${this.formatDate(file.createdAt)}</span>
                        </div>
                    </div>
                </div>
                <p class="file-description">${file.description || 'ملف تعليمي مفيد للطلاب'}</p>
                <div class="file-actions">
                    <button class="action-btn download-btn" data-id="${file.id}">
                        <i class="fas fa-download"></i> تحميل
                    </button>
                    <button class="action-btn preview-btn" data-url="${file.url}">
                        <i class="fas fa-eye"></i> معاينة
                    </button>
                </div>
            </div>
        `).join('');
        
        container.querySelectorAll('.download-btn').forEach(btn => {
            btn.addEventListener('click', () => this.downloadFile(btn.dataset.id));
        });
        
        container.querySelectorAll('.preview-btn').forEach(btn => {
            btn.addEventListener('click', () => this.previewFile(btn.dataset.url));
        });
    }

    renderFeaturedFiles() {
        const container = document.getElementById('featuredSlider');
        if (!container) return;
        
        container.innerHTML = `
            <div class="slider-container">
                ${this.featuredFiles.map(file => `
                    <div class="slider-item">
                        <div class="file-header">
                            <div class="file-icon">
                                <i class="fas fa-star"></i>
                            </div>
                            <div class="file-info">
                                <h3 class="file-name">${file.name}</h3>
                                <div class="file-meta">
                                    <span><i class="fas fa-book"></i> ${file.subject}</span>
                                </div>
                            </div>
                        </div>
                        <p class="file-description">${file.description || 'ملف مميز مختار بعناية'}</p>
                        <div class="file-actions">
                            <button class="action-btn download-btn" data-id="${file.id}">
                                <i class="fas fa-download"></i> تحميل
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="slider-controls">
                <button class="slider-btn slider-prev">
                    <i class="fas fa-chevron-right"></i>
                </button>
                <button class="slider-btn slider-next">
                    <i class="fas fa-chevron-left"></i>
                </button>
            </div>
        `;
        
        container.querySelectorAll('.download-btn').forEach(btn => {
            btn.addEventListener('click', () => this.downloadFile(btn.dataset.id));
        });
        
        this.initSlider();
    }

    initSlider() {
        const slider = document.querySelector('.slider-container');
        const prevBtn = document.querySelector('.slider-prev');
        const nextBtn = document.querySelector('.slider-next');
        
        if (slider && prevBtn && nextBtn) {
            prevBtn.addEventListener('click', () => {
                slider.scrollLeft -= 400;
            });
            
            nextBtn.addEventListener('click', () => {
                slider.scrollLeft += 400;
            });
        }
    }

    filterSubjects(category) {
        const cards = document.querySelectorAll('.subject-card');
        cards.forEach(card => {
            if (category === 'all' || card.dataset.category === category) {
                card.style.display = 'block';
                setTimeout(() => card.style.opacity = '1', 50);
            } else {
                card.style.opacity = '0';
                setTimeout(() => card.style.display = 'none', 300);
            }
        });
    }

    async downloadFile(fileId) {
        try {
            if (!await this.ensureFirebaseConnection()) return;
            
            const doc = await this.db.collection('files').doc(fileId).get();
            if (!doc.exists) {
                this.showNotification('الملف غير موجود', 'error');
                return;
            }
            
            const file = doc.data();
            
            await this.db.collection('files').doc(fileId).update({
                downloads: (file.downloads || 0) + 1
            });
            
            const subjectDoc = await this.db.collection('subjects')
                .where('name', '==', file.subject)
                .limit(1)
                .get();
            
            if (!subjectDoc.empty) {
                const subject = subjectDoc.docs[0];
                await this.db.collection('subjects').doc(subject.id).update({
                    downloads: (subject.data().downloads || 0) + 1
                });
            }
            
            window.open(file.url, '_blank');
            
            this.showNotification('جاري تحميل الملف...', 'success');
            
        } catch (error) {
            console.error('❌ خطأ في تحميل الملف:', error);
            this.showNotification('تعذر تحميل الملف', 'error');
        }
    }

    previewFile(url) {
        window.open(url, '_blank');
    }

    getFileIcon(type) {
        const icons = {
            'pdf': 'fa-file-pdf',
            'doc': 'fa-file-word',
            'docx': 'fa-file-word',
            'ppt': 'fa-file-powerpoint',
            'pptx': 'fa-file-powerpoint',
            'xls': 'fa-file-excel',
            'xlsx': 'fa-file-excel',
            'zip': 'fa-file-archive',
            'rar': 'fa-file-archive',
            'jpg': 'fa-file-image',
            'png': 'fa-file-image',
            'mp4': 'fa-file-video',
            'mp3': 'fa-file-audio'
        };
        return icons[type?.toLowerCase()] || 'fa-file';
    }

    formatDate(timestamp) {
        if (!timestamp) return 'غير محدد';
        try {
            const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
            return date.toLocaleDateString('ar-SA', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (e) {
            return 'غير محدد';
        }
    }

    // ===== لوحة التحكم =====
    initAdminDashboard() {
        const loginForm = document.getElementById('loginForm');
        const showPasswordBtn = document.getElementById('showPassword');
        
        if (showPasswordBtn) {
            showPasswordBtn.addEventListener('click', () => {
                const passwordInput = document.getElementById('password');
                const type = passwordInput.type === 'password' ? 'text' : 'password';
                passwordInput.type = type;
                showPasswordBtn.innerHTML = type === 'password' ? 
                    '<i class="fas fa-eye"></i>' : 
                    '<i class="fas fa-eye-slash"></i>';
            });
        }
        
        if (loginForm) {
            loginForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const email = document.getElementById('email').value;
                const password = document.getElementById('password').value;
                const loginBtn = document.querySelector('.login-btn');
                
                if (loginBtn) {
                    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري تسجيل الدخول...';
                    loginBtn.disabled = true;
                }
                
                try {
                    await this.initializeFirebase();
                    const userCredential = await this.auth.signInWithEmailAndPassword(email, password);
                    this.currentUser = userCredential.user;
                    await this.showDashboard();
                    this.showNotification('تم تسجيل الدخول بنجاح!', 'success');
                } catch (error) {
                    this.showNotification(this.getErrorMessage(error.code), 'error');
                    if (loginBtn) {
                        loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> تسجيل الدخول';
                        loginBtn.disabled = false;
                    }
                }
            });
        }
        
        this.auth?.onAuthStateChanged((user) => {
            if (user) {
                this.currentUser = user;
                this.showDashboard();
            }
        });
    }

    getErrorMessage(errorCode) {
        const messages = {
            'auth/user-not-found': 'المستخدم غير موجود',
            'auth/wrong-password': 'كلمة المرور غير صحيحة',
            'auth/invalid-email': 'البريد الإلكتروني غير صالح',
            'auth/user-disabled': 'هذا الحساب معطل',
            'auth/too-many-requests': 'محاولات كثيرة جداً، حاول لاحقاً',
            'auth/network-request-failed': 'خطأ في الاتصال بالشبكة'
        };
        return messages[errorCode] || 'حدث خطأ في تسجيل الدخول';
    }

    async showDashboard() {
        const loginContainer = document.getElementById('loginContainer');
        const dashboardContainer = document.getElementById('dashboardContainer');
        
        if (loginContainer) loginContainer.style.display = 'none';
        if (dashboardContainer) {
            dashboardContainer.style.display = 'block';
            this.createDashboard();
            await this.loadDashboardData();
        }
    }

    createDashboard() {
        const container = document.getElementById('dashboardContainer');
        if (!container) return;
        
        container.innerHTML = `
            <!-- Header -->
            <header class="dashboard-header">
                <a href="/" class="dashboard-logo">
                    <i class="fas fa-cogs"></i>
                    <span>لوحة تحكم just4just-JO</span>
                </a>
                
                <div class="dashboard-actions">
                    <div class="user-info">
                        <div class="user-avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <span>${this.currentUser?.email || 'مستخدم'}</span>
                    </div>
                    <button class="logout-btn" id="logoutBtn">
                        <i class="fas fa-sign-out-alt"></i>
                        تسجيل الخروج
                    </button>
                </div>
            </header>
            
            <!-- Content -->
            <div class="dashboard-content">
                <div class="dashboard-grid">
                    <!-- Sidebar -->
                    <aside class="dashboard-sidebar">
                        <ul class="sidebar-menu">
                            <li class="sidebar-item">
                                <a href="#" class="sidebar-link active" data-tab="dashboard">
                                    <i class="fas fa-tachometer-alt"></i>
                                    لوحة التحكم
                                </a>
                            </li>
                            <li class="sidebar-item">
                                <a href="#" class="sidebar-link" data-tab="files">
                                    <i class="fas fa-file-upload"></i>
                                    رفع الملفات
                                </a>
                            </li>
                            <li class="sidebar-item">
                                <a href="#" class="sidebar-link" data-tab="subjects">
                                    <i class="fas fa-book"></i>
                                    إدارة المواد
                                </a>
                            </li>
                            <li class="sidebar-item">
                                <a href="#" class="sidebar-link" data-tab="pending">
                                    <i class="fas fa-clock"></i>
                                    المواد المنتظرة
                                </a>
                            </li>
                            <li class="sidebar-item">
                                <a href="#" class="sidebar-link" data-tab="difficult-subjects">
                                    <i class="fas fa-chart-bar"></i>
                                    إدارة المواد الصعبة
                                </a>
                            </li>
                            <li class="sidebar-item">
                                <a href="#" class="sidebar-link" data-tab="stats">
                                    <i class="fas fa-chart-bar"></i>
                                    الإحصائيات
                                </a>
                            </li>
                            <li class="sidebar-item">
                                <a href="#" class="sidebar-link" data-tab="settings">
                                    <i class="fas fa-cog"></i>
                                    الإعدادات
                                </a>
                            </li>
                        </ul>
                    </aside>
                    
                    <!-- Main Content -->
                    <main class="dashboard-main" id="dashboardMain">
                        <div class="loading-state">
                            <div class="loader"></div>
                            <p>جاري تحميل لوحة التحكم...</p>
                        </div>
                    </main>
                </div>
            </div>
        `;
        
        this.initDashboardEvents();
    }

    initDashboardEvents() {
        document.getElementById('logoutBtn')?.addEventListener('click', () => this.logout());
        
        document.querySelectorAll('.sidebar-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchTab(link.dataset.tab);
                
                document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
    }

    async switchTab(tabName) {
        const mainContent = document.getElementById('dashboardMain');
        if (!mainContent) return;
        
        switch(tabName) {
            case 'dashboard':
                await this.loadDashboardTab(mainContent);
                break;
            case 'files':
                await this.loadFilesTab(mainContent);
                break;
            case 'subjects':
                await this.loadSubjectsTab(mainContent);
                break;
            case 'pending':
                await this.loadPendingSubjectsTab(mainContent);
                break;
            case 'difficult-subjects':
                await this.loadDifficultSubjectsTab(mainContent);
                break;
            case 'stats':
                await this.loadStatsTab(mainContent);
                break;
            case 'settings':
                await this.loadSettingsTab(mainContent);
                break;

        }
    }

    async loadDashboardData() {
        await this.switchTab('dashboard');
    }

    async loadDashboardTab(container) {
        try {
            if (!await this.ensureFirebaseConnection()) {
                container.innerHTML = '<div class="error-state">تعذر الاتصال بقاعدة البيانات</div>';
                return;
            }
            
            const filesCount = await this.getCollectionCount('files');
            const subjectsCount = await this.getCollectionCount('subjects');
            const featuredCount = await this.getFeaturedCount();
            const totalDownloads = await this.getTotalDownloads();
            
            const html = `
                <h1 class="dashboard-title">
                    <i class="fas fa-tachometer-alt"></i>
                    نظرة عامة
                </h1>
                
                <div class="admin-stats-grid">
                    <div class="admin-stat-card">
                        <div class="admin-stat-icon">
                            <i class="fas fa-file"></i>
                        </div>
                        <div class="admin-stat-number">${filesCount}</div>
                        <div class="admin-stat-label">الملفات</div>
                    </div>
                    
                    <div class="admin-stat-card">
                        <div class="admin-stat-icon">
                            <i class="fas fa-book"></i>
                        </div>
                        <div class="admin-stat-number">${subjectsCount}</div>
                        <div class="admin-stat-label">المواد</div>
                    </div>
                    
                    <div class="admin-stat-card">
                        <div class="admin-stat-icon">
                            <i class="fas fa-star"></i>
                        </div>
                        <div class="admin-stat-number">${featuredCount}</div>
                        <div class="admin-stat-label">ملفات مميزة</div>
                    </div>
                    
                    <div class="admin-stat-card">
                        <div class="admin-stat-icon">
                            <i class="fas fa-download"></i>
                        </div>
                        <div class="admin-stat-number">${totalDownloads}</div>
                        <div class="admin-stat-label">مجموع التحميلات</div>
                    </div>
                </div>
                
                <div class="recent-activity">
                    <h2 class="dashboard-title">
                        <i class="fas fa-history"></i>
                        النشاط الأخير
                    </h2>
                    <div id="recentActivity">
                        <div class="loading-state">
                            <div class="loader"></div>
                            <p>جاري تحميل النشاط...</p>
                        </div>
                    </div>
                </div>
                
                <div class="quick-actions">
                    <h2 class="dashboard-title">
                        <i class="fas fa-bolt"></i>
                        إجراءات سريعة
                    </h2>
                    <div class="actions-grid">
                        <button class="btn btn-primary" onclick="app.switchTab('files')">
                            <i class="fas fa-upload"></i>
                            رفع ملف جديد
                        </button>
                        <button class="btn btn-secondary" onclick="app.switchTab('subjects')">
                            <i class="fas fa-plus"></i>
                            إضافة مادة جديدة
                        </button>
                        <a href="/" class="btn btn-secondary" target="_blank">
                            <i class="fas fa-external-link-alt"></i>
                            زيارة الموقع
                        </a>
                    </div>
                </div>
            `;
            
            container.innerHTML = html;
            
            await this.loadRecentActivity();
            
        } catch (error) {
            console.error('❌ خطأ في تحميل لوحة التحكم:', error);
            container.innerHTML = '<div class="error-state">خطأ في تحميل البيانات</div>';
        }
    }

    async loadRecentActivity() {
        const container = document.getElementById('recentActivity');
        if (!container) return;
        
        try {
            if (!this.db) {
                container.innerHTML = '<p class="empty-text">لا يمكن الاتصال بقاعدة البيانات</p>';
                return;
            }
            
            const snapshot = await this.db.collection('files')
                .orderBy('createdAt', 'desc')
                .limit(10)
                .get();
            
            if (snapshot.empty) {
                container.innerHTML = '<p class="empty-text">لا يوجد نشاط حديث</p>';
                return;
            }
            
            let html = '<div class="activity-list">';
            
            snapshot.forEach(doc => {
                const file = doc.data();
                const date = file.createdAt?.toDate ? 
                    file.createdAt.toDate().toLocaleDateString('ar-SA') : 
                    'غير محدد';
                
                html += `
                    <div class="activity-item">
                        <div class="activity-icon">
                            <i class="fas fa-file-upload"></i>
                        </div>
                        <div class="activity-content">
                            <p><strong>${file.name}</strong> تم رفعه</p>
                            <small>${date} • ${file.subject}</small>
                        </div>
                    </div>
                `;
            });
            
            html += '</div>';
            container.innerHTML = html;
            
        } catch (error) {
            container.innerHTML = '<p class="error-text">تعذر تحميل النشاط</p>';
        }
    }

    async loadFilesTab(container) {
        try {
            if (!await this.ensureFirebaseConnection()) {
                container.innerHTML = '<div class="error-state">تعذر الاتصال بقاعدة البيانات</div>';
                return;
            }
            
            let subjects = [];
            try {
                const subjectsSnapshot = await this.db.collection('subjects').get();
                subjects = subjectsSnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
            } catch (error) {
                console.error('❌ خطأ في جلب المواد:', error);
            }
            
            const html = `
                <div class="admin-tabs">
                    <button class="admin-tab active" data-file-tab="upload">رفع ملف جديد</button>
                    <button class="admin-tab" data-file-tab="manage">إدارة الملفات</button>
                </div>
                
                <div class="tab-content active" id="uploadTab">
                    <h2 class="dashboard-title">
                        <i class="fas fa-file-upload"></i>
                        رفع ملف جديد
                    </h2>
                    
                    <form class="admin-form" id="uploadForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="fileName">اسم الملف *</label>
                                <input type="text" id="fileName" required placeholder="مثال: ملخص مقرر الرياضيات">
                            </div>
                            <div class="form-group">
                                <label for="fileSubject">المادة *</label>
                                <select id="fileSubject" required>
                                    <option value="">اختر المادة</option>
                                    ${subjects.length > 0 ? subjects.map(s => `<option value="${s.name}">${s.name}</option>`).join('') : '<option value="">لا توجد مواد مضافة</option>'}
                                </select>
                                ${subjects.length === 0 ? '<small style="color: #f39c12; display: block; margin-top: 5px;">يجب إضافة مواد أولاً من قسم "إدارة المواد"</small>' : ''}
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="fileType">نوع الملف *</label>
                                <select id="fileType" required>
                                    <option value="pdf">PDF</option>
                                    <option value="doc">Word</option>
                                    <option value="docx">Word</option>
                                    <option value="ppt">PowerPoint</option>
                                    <option value="pptx">PowerPoint</option>
                                    <option value="xls">Excel</option>
                                    <option value="xlsx">Excel</option>
                                    <option value="zip">ZIP</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="fileSize">حجم الملف (MB)</label>
                                <input type="number" id="fileSize" min="0" step="0.1" placeholder="مثال: 2.5">
                            </div>
                        </div>
                        
                        <div class="form-group-full">
                            <label for="fileDescription">الوصف</label>
                            <textarea id="fileDescription" rows="3" placeholder="وصف مختصر للملف..."></textarea>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="fileUrl">رابط Google Drive *</label>
                                <input type="url" id="fileUrl" required placeholder="https://drive.google.com/file/d/...">
                                <small class="form-help">انسخ رابط المشاركة من Google Drive واضمن صلاحيات المشاهدة للجميع</small>
                            </div>
                            <div class="form-group">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="fileFeatured">
                                    ملف مميز
                                </label>
                            </div>
                        </div>
                        
                        <div class="form-actions">
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-upload"></i>
                                رفع الملف
                            </button>
                            <button type="reset" class="btn btn-secondary">
                                <i class="fas fa-redo"></i>
                                مسح النموذج
                            </button>
                        </div>
                    </form>
                </div>
                
                <div class="tab-content" id="manageTab">
                    <h2 class="dashboard-title">
                        <i class="fas fa-list"></i>
                        إدارة الملفات
                    </h2>
                    
                    <div id="filesList">
                        <div class="loading-state">
                            <div class="loader"></div>
                            <p>جاري تحميل الملفات...</p>
                        </div>
                    </div>
                </div>
            `;
            
            container.innerHTML = html;
            
            this.initFilesTabEvents();
            await this.loadFilesList();
            
        } catch (error) {
            console.error('❌ خطأ في تحميل صفحة الملفات:', error);
            container.innerHTML = '<div class="error-state">خطأ في تحميل النموذج</div>';
        }
    }

    initFilesTabEvents() {
        document.querySelectorAll('[data-file-tab]').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.getAttribute('data-file-tab');
                
                document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                
                tab.classList.add('active');
                const tabElement = document.getElementById(tabName + 'Tab');
                if (tabElement) tabElement.classList.add('active');
            });
        });
        
        const uploadForm = document.getElementById('uploadForm');
        uploadForm?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.uploadFile();
        });
    }

    async uploadFile() {
        const fileName = document.getElementById('fileName');
        const fileSubject = document.getElementById('fileSubject');
        const fileUrl = document.getElementById('fileUrl');
        
        if (!fileName || !fileSubject || !fileUrl) {
            this.showNotification('عناصر النموذج غير موجودة. يرجى تحديث الصفحة.', 'error');
            return;
        }
        
        const fileData = {
            name: fileName.value.trim(),
            subject: fileSubject.value,
            type: document.getElementById('fileType').value,
            description: document.getElementById('fileDescription').value.trim() || 'ملف تعليمي مفيد',
            url: fileUrl.value.trim(),
            size: parseFloat(document.getElementById('fileSize').value) || 0,
            featured: document.getElementById('fileFeatured').checked,
            downloads: 0,
            views: 0,
            createdAt: new Date(),
            createdBy: this.currentUser?.email || 'admin'
        };
        
        if (!this.validateFileData(fileData)) {
            return;
        }
        
        try {
            this.showLoading('جاري رفع الملف...');
            
            if (!this.db) {
                await this.initializeFirebase();
                if (!this.db) {
                    this.hideLoading();
                    this.showNotification('تعذر الاتصال بقاعدة البيانات', 'error');
                    return;
                }
            }
            
            await this.db.collection('files').add(fileData);
            
            this.showNotification('تم رفع الملف بنجاح!', 'success');
            document.getElementById('uploadForm').reset();
            
            await this.loadFilesList();
            
            if (fileData.subject) {
                try {
                    const subjectDoc = await this.db.collection('subjects')
                        .where('name', '==', fileData.subject)
                        .limit(1)
                        .get();
                    
                    if (!subjectDoc.empty) {
                        const subject = subjectDoc.docs[0];
                        await this.db.collection('subjects').doc(subject.id).update({
                            fileCount: (subject.data().fileCount || 0) + 1
                        });
                    }
                } catch (error) {
                    console.error('❌ خطأ في تحديث عدد ملفات المادة:', error);
                }
            }
            
        } catch (error) {
            console.error('❌ خطأ في رفع الملف:', error);
            this.showNotification(`فشل رفع الملف: ${error.message}`, 'error');
        } finally {
            this.hideLoading();
        }
    }

    validateFileData(data) {
        let isValid = true;
        let message = '';
        
        if (!data.name || data.name.length < 3) {
            isValid = false;
            message = 'اسم الملف يجب أن يكون 3 أحرف على الأقل';
        } else if (!data.subject || data.subject === '') {
            isValid = false;
            message = 'يرجى اختيار المادة';
        } else if (!data.url || data.url.trim() === '') {
            isValid = false;
            message = 'يرجى إدخال رابط الملف';
        } else if (data.url && !data.url.includes('http')) {
            isValid = false;
            message = 'الرابط يجب أن يبدأ بـ http:// أو https://';
        }
        
        if (!isValid) {
            this.showNotification(message, 'error');
        }
        
        return isValid;
    }

    async loadFilesList() {
        const container = document.getElementById('filesList');
        if (!container) return;
        
        try {
            if (!this.db) {
                container.innerHTML = '<p class="error-text">تعذر الاتصال بقاعدة البيانات</p>';
                return;
            }
            
            const filesSnapshot = await this.db.collection('files')
                .orderBy('createdAt', 'desc')
                .limit(50)
                .get();
            
            if (filesSnapshot.empty) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-file"></i>
                        <p>لا توجد ملفات مرفوعة بعد</p>
                    </div>
                `;
                return;
            }
            
            let html = `
                <div class="table-responsive">
                    <table class="admin-table">
                        <thead>
                            <tr>
                                <th>الملف</th>
                                <th>المادة</th>
                                <th>النوع</th>
                                <th>التاريخ</th>
                                <th>الحالة</th>
                                <th>الإجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
            `;
            
            filesSnapshot.forEach(doc => {
                const file = doc.data();
                const date = file.createdAt?.toDate ? 
                    file.createdAt.toDate().toLocaleDateString('ar-SA') : 
                    'غير محدد';
                
                html += `
                    <tr>
                        <td class="file-name-cell">
                            <div class="file-info-wrapper">
                                <i class="fas ${this.getFileIcon(file.type)} file-type-icon" style="color: var(--primary);"></i>
                                <span class="file-name-text">${this.truncateText(file.name, 30)}</span>
                            </div>
                        </td>
                        <td><span class="subject-badge">${file.subject}</span></td>
                        <td><span class="file-type-badge">${file.type}</span></td>
                        <td><span class="date-text">${date}</span></td>
                        <td>
                            ${file.featured ? 
                                '<span class="status-badge featured"><i class="fas fa-star"></i> مميز</span>' : 
                                '<span class="status-badge"><i class="fas fa-file"></i> عادي</span>'
                            }
                        </td>
                        <td>
                            <div class="action-buttons">
                                <button class="btn-icon btn-edit" data-id="${doc.id}" title="تعديل">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-icon btn-delete" data-id="${doc.id}" title="حذف">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            });
            
            html += `
                        </tbody>
                    </table>
                </div>
            `;
            
            container.innerHTML = html;
            
            container.querySelectorAll('.btn-edit').forEach(btn => {
                btn.addEventListener('click', () => this.editFile(btn.dataset.id));
            });
            
            container.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', () => this.deleteFile(btn.dataset.id));
            });
            
        } catch (error) {
            console.error('❌ خطأ في تحميل الملفات:', error);
            container.innerHTML = '<div class="error-state">خطأ في تحميل الملفات</div>';
        }
    }

    truncateText(text, maxLength) {
        if (!text) return '';
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }

    async editFile(fileId) {
        try {
            if (!await this.ensureFirebaseConnection()) {
                this.showNotification('تعذر الاتصال بقاعدة البيانات', 'error');
                return;
            }

            const fileDoc = await this.db.collection('files').doc(fileId).get();
            if (!fileDoc.exists) {
                this.showNotification('الملف غير موجود', 'error');
                return;
            }

            const file = fileDoc.data();
            
            const subjectsSnapshot = await this.db.collection('subjects').get();
            const subjects = subjectsSnapshot.docs.map(doc => doc.data().name);

            const html = `
                <div class="modal-header">
                    <h3><i class="fas fa-edit"></i> تعديل الملف</h3>
                    <button class="modal-close" onclick="app.closeModal()">&times;</button>
                </div>
                <form id="editFileForm" class="admin-form">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="editFileName">اسم الملف *</label>
                            <input type="text" id="editFileName" value="${file.name}" required>
                        </div>
                        <div class="form-group">
                            <label for="editFileSubject">المادة *</label>
                            <select id="editFileSubject" required>
                                <option value="">اختر المادة</option>
                                ${subjects.map(s => `<option value="${s}" ${file.subject === s ? 'selected' : ''}>${s}</option>`).join('')}
                            </select>
                        </div>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label for="editFileType">نوع الملف *</label>
                            <select id="editFileType" required>
                                <option value="pdf" ${file.type === 'pdf' ? 'selected' : ''}>PDF</option>
                                <option value="doc" ${file.type === 'doc' ? 'selected' : ''}>Word (DOC)</option>
                                <option value="docx" ${file.type === 'docx' ? 'selected' : ''}>Word (DOCX)</option>
                                <option value="ppt" ${file.type === 'ppt' ? 'selected' : ''}>PowerPoint (PPT)</option>
                                <option value="pptx" ${file.type === 'pptx' ? 'selected' : ''}>PowerPoint (PPTX)</option>
                                <option value="xls" ${file.type === 'xls' ? 'selected' : ''}>Excel (XLS)</option>
                                <option value="xlsx" ${file.type === 'xlsx' ? 'selected' : ''}>Excel (XLSX)</option>
                                <option value="zip" ${file.type === 'zip' ? 'selected' : ''}>ZIP</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="editFileSize">الحجم (MB)</label>
                            <input type="number" id="editFileSize" step="0.1" value="${file.size || 0}">
                        </div>
                    </div>

                    <div class="form-group-full">
                        <label for="editFileDescription">الوصف</label>
                        <textarea id="editFileDescription" rows="3">${file.description || ''}</textarea>
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label for="editFileUrl">رابط الملف *</label>
                            <input type="url" id="editFileUrl" value="${file.url}" required>
                        </div>
                        <div class="form-group checkbox-group">
                            <label class="checkbox-label">
                                <input type="checkbox" id="editFileFeatured" ${file.featured ? 'checked' : ''}>
                                ملف مميز
                            </label>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i> حفظ التعديلات
                        </button>
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal()">
                            <i class="fas fa-times"></i> إلغاء
                        </button>
                    </div>
                </form>
            `;

            this.createModal(html);

            document.getElementById('editFileForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const updatedData = {
                    name: document.getElementById('editFileName').value.trim(),
                    subject: document.getElementById('editFileSubject').value,
                    type: document.getElementById('editFileType').value,
                    size: parseFloat(document.getElementById('editFileSize').value) || 0,
                    description: document.getElementById('editFileDescription').value.trim(),
                    url: document.getElementById('editFileUrl').value.trim(),
                    featured: document.getElementById('editFileFeatured').checked,
                    updatedAt: new Date()
                };

                if (!updatedData.name || !updatedData.subject || !updatedData.url) {
                    this.showNotification('جميع الحقول المطلوبة يجب أن تمتلئ', 'error');
                    return;
                }

                try {
                    this.showLoading('جاري حفظ التعديلات...');
                    
                    await this.db.collection('files').doc(fileId).update(updatedData);
                    
                    this.showNotification('تم تحديث الملف بنجاح', 'success');
                    this.closeModal();
                    
                    if (document.getElementById('manageTab')?.classList.contains('active')) {
                        await this.loadFilesList();
                    }
                    
                } catch (error) {
                    console.error('❌ خطأ في تحديث الملف:', error);
                    this.showNotification('فشل تحديث الملف: ' + error.message, 'error');
                } finally {
                    this.hideLoading();
                }
            });

        } catch (error) {
            console.error('❌ خطأ في تحميل بيانات الملف للتعديل:', error);
            this.showNotification('حدث خطأ أثناء تحميل بيانات الملف', 'error');
        }
    }

    async deleteFile(fileId) {
        if (!confirm('⚠️ هل أنت متأكد من حذف هذا الملف؟ لا يمكن التراجع عن هذا الإجراء.')) {
            return;
        }
        
        try {
            this.showLoading('جاري حذف الملف...');
            
            if (!await this.ensureFirebaseConnection()) {
                this.hideLoading();
                this.showNotification('تعذر الاتصال بقاعدة البيانات', 'error');
                return;
            }
            
            const fileDoc = await this.db.collection('files').doc(fileId).get();
            if (!fileDoc.exists) {
                this.hideLoading();
                this.showNotification('الملف غير موجود', 'error');
                return;
            }
            
            const fileData = fileDoc.data();
            const subjectName = fileData.subject;
            
            await this.db.collection('files').doc(fileId).delete();
            
            if (subjectName) {
                const subjectQuery = await this.db.collection('subjects')
                    .where('name', '==', subjectName)
                    .limit(1)
                    .get();
                
                if (!subjectQuery.empty) {
                    const subjectDoc = subjectQuery.docs[0];
                    const currentCount = subjectDoc.data().fileCount || 0;
                    await this.db.collection('subjects').doc(subjectDoc.id).update({
                        fileCount: Math.max(0, currentCount - 1)
                    });
                }
            }
            
            this.showNotification('تم حذف الملف بنجاح', 'success');
            
            if (document.getElementById('manageTab')?.classList.contains('active')) {
                await this.loadFilesList();
            }
            
        } catch (error) {
            console.error('❌ خطأ في حذف الملف:', error);
            this.showNotification('فشل حذف الملف: ' + error.message, 'error');
        } finally {
            this.hideLoading();
        }
    }

    async loadSubjectsTab(container) {
        try {
            if (!await this.ensureFirebaseConnection()) {
                container.innerHTML = '<div class="error-state">تعذر الاتصال بقاعدة البيانات</div>';
                return;
            }
            
            const html = `
                <h2 class="dashboard-title">
                    <i class="fas fa-book"></i>
                    إدارة المواد
                </h2>
                
                <div class="admin-tabs">
                    <button class="admin-tab active" data-subject-tab="add">إضافة مادة جديدة</button>
                    <button class="admin-tab" data-subject-tab="manage">المواد الحالية</button>
                </div>
                
                <div class="tab-content active" id="addSubjectTab">
                    <form class="admin-form" id="addSubjectForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="subjectName">اسم المادة *</label>
                                <input type="text" id="subjectName" required placeholder="مثال: الرياضيات">
                            </div>
                            <div class="form-group">
                                <label for="subjectType">نوع المادة *</label>
                                <select id="subjectType" required>
                                    <option value="">اختر نوع المادة</option>
                                    <option value="general">مواد عامة</option>
                                    <option value="university_compulsory">إجباري جامعة</option>
                                    <option value="university_elective">مواد حرة</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="subjectIcon">الأيقونة</label>
                                <select id="subjectIcon">
                                    <option value="fa-book">كتاب</option>
                                    <option value="fa-calculator">آلة حاسبة</option>
                                    <option value="fa-flask">مختبر</option>
                                    <option value="fa-code">برمجة</option>
                                    <option value="fa-language">لغة</option>
                                    <option value="fa-pencil-alt">كتابة</option>
                                    <option value="fa-chart-bar">إحصاء</option>
                                    <option value="fa-university">جامعة</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="subjectColor">اللون</label>
                                <input type="color" id="subjectColor" value="#4A6CF7">
                            </div>
                        </div>
                        
                        <div class="form-group-full">
                            <label for="subjectDescription">الوصف</label>
                            <textarea id="subjectDescription" rows="3" placeholder="وصف مختصر للمادة..."></textarea>
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="subjectCategory">التصنيف</label>
                                <select id="subjectCategory">
                                    <option value="engineering">الهندسة</option>
                                    <option value="science">العلوم</option>
                                    <option value="medical">الطبية</option>
                                    <option value="humanities">الإنسانية</option>
                                    <option value="business">الأعمال</option>
                                    <option value="arts">الفنون</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-actions">
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-plus"></i>
                                إضافة المادة
                            </button>
                        </div>
                    </form>
                </div>
                
                <div class="tab-content" id="manageSubjectTab">
                    <div id="subjectsList">
                        <div class="loading-state">
                            <div class="loader"></div>
                            <p>جاري تحميل المواد...</p>
                        </div>
                    </div>
                </div>
            `;
            
            container.innerHTML = html;
            
            this.initSubjectsTabEvents();
            await this.loadSubjectsList();
            
        } catch (error) {
            console.error('❌ خطأ في تحميل صفحة المواد:', error);
            container.innerHTML = '<div class="error-state">خطأ في تحميل النموذج</div>';
        }
    }

    initSubjectsTabEvents() {
        document.querySelectorAll('[data-subject-tab]').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.getAttribute('data-subject-tab');
                
                document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                
                tab.classList.add('active');
                const tabElement = document.getElementById(tabName + 'SubjectTab');
                if (tabElement) tabElement.classList.add('active');
            });
        });
        
        const addSubjectForm = document.getElementById('addSubjectForm');
        addSubjectForm?.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.addSubject();
        });
    }

    async addSubject() {
        const subjectName = document.getElementById('subjectName');
        const subjectType = document.getElementById('subjectType');
        
        if (!subjectName || !subjectType) return;
        
        const subjectData = {
            name: subjectName.value.trim(),
            type: subjectType.value,
            icon: document.getElementById('subjectIcon').value,
            description: document.getElementById('subjectDescription').value.trim(),
            category: document.getElementById('subjectCategory').value,
            color: document.getElementById('subjectColor').value,
            fileCount: 0,
            downloads: 0,
            views: 0,
            createdAt: new Date(),
            pageUrl: `subject.html?id=${Date.now()}`
        };
        
        if (!subjectData.name) {
            this.showNotification('يرجى إدخال اسم المادة', 'error');
            return;
        }
        
        if (!subjectData.type) {
            this.showNotification('يرجى اختيار نوع المادة', 'error');
            return;
        }
        
        try {
            this.showLoading('جاري إنشاء المادة...');
            
            if (!this.db) {
                await this.initializeFirebase();
                if (!this.db) {
                    this.hideLoading();
                    this.showNotification('تعذر الاتصال بقاعدة البيانات', 'error');
                    return;
                }
            }
            
            const docRef = await this.db.collection('subjects').add(subjectData);
            
            await this.db.collection('subjects').doc(docRef.id).update({
                pageUrl: `subject.html?id=${docRef.id}`
            });
            
            this.showNotification('تمت إضافة المادة بنجاح!', 'success');
            document.getElementById('addSubjectForm').reset();
            
            await this.loadSubjectsList();
            
        } catch (error) {
            console.error('❌ خطأ في إضافة المادة:', error);
            this.showNotification(`فشل إضافة المادة: ${error.message}`, 'error');
        } finally {
            this.hideLoading();
        }
    }

    async loadSubjectsList() {
        const container = document.getElementById('subjectsList');
        if (!container) return;
        
        try {
            if (!this.db) {
                container.innerHTML = '<div class="error-state">تعذر الاتصال بقاعدة البيانات</div>';
                return;
            }
            
            const subjectsSnapshot = await this.db.collection('subjects').get();
            
            if (subjectsSnapshot.empty) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-book"></i>
                        <p>لا توجد مواد مضافة بعد</p>
                    </div>
                `;
                return;
            }
            
            let html = '<div class="subjects-grid-admin">';
            
            subjectsSnapshot.forEach(doc => {
                const subject = doc.data();
                const typeText = subject.type === 'university_compulsory' ? 'إجباري جامعة' : 
                               subject.type === 'university_elective' ? 'مواد حرة' : 'مواد عامة';
                const fileCount = subject.fileCount || 0;
                const downloads = subject.downloads || 0;
                
                html += `
                    <div class="admin-subject-card" style="border-top: 4px solid ${subject.color || 'var(--primary)'}">
                        <div class="subject-header">
                            <div class="subject-icon" style="background: ${subject.color || 'var(--primary)'}">
                                <i class="fas ${subject.icon || 'fa-book'}"></i>
                            </div>
                            <div class="subject-info">
                                <h3 class="subject-name">${subject.name}</h3>
                                <p class="subject-type"><i class="fas fa-tag"></i> ${typeText}</p>
                            </div>
                        </div>
                        
                        <div class="subject-stats">
                            <div class="stat-item">
                                <i class="fas fa-file"></i>
                                <span>${fileCount} ملف</span>
                            </div>
                            <div class="stat-item">
                                <i class="fas fa-download"></i>
                                <span>${downloads} تحميل</span>
                            </div>
                        </div>
                        
                        <p class="subject-description">${subject.description || 'لا يوجد وصف'}</p>
                        
                        <div class="subject-footer">
                            <div class="subject-actions">
                                <a href="${subject.pageUrl || `subject.html?id=${doc.id}`}" target="_blank" class="btn-icon btn-view" title="عرض الصفحة">
                                    <i class="fas fa-external-link-alt"></i>
                                </a>
                                <button class="btn-icon btn-edit" data-id="${doc.id}" title="تعديل">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-icon btn-delete" data-id="${doc.id}" title="حذف">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            html += '</div>';
            container.innerHTML = html;
            
            container.querySelectorAll('.btn-edit').forEach(btn => {
                btn.addEventListener('click', () => this.editSubject(btn.dataset.id));
            });
            
            container.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', () => this.deleteSubject(btn.dataset.id));
            });
            
        } catch (error) {
            console.error('❌ خطأ في تحميل المواد:', error);
            container.innerHTML = '<div class="error-state">خطأ في تحميل المواد</div>';
        }
    }

    async editSubject(subjectId) {
        try {
            const doc = await this.db.collection('subjects').doc(subjectId).get();
            if (!doc.exists) {
                this.showNotification('المادة غير موجودة', 'error');
                return;
            }
            
            const subject = doc.data();
            
            const html = `
                <div class="modal-header">
                    <h3>تعديل المادة: ${subject.name}</h3>
                    <button class="modal-close" onclick="app.closeModal()">&times;</button>
                </div>
                <form id="editSubjectForm">
                    <div class="form-group">
                        <label for="editSubjectName">اسم المادة</label>
                        <input type="text" id="editSubjectName" value="${subject.name}" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="editSubjectType">نوع المادة</label>
                        <select id="editSubjectType" required>
                            <option value="general" ${subject.type === 'general' ? 'selected' : ''}>مواد عامة</option>
                            <option value="university_compulsory" ${subject.type === 'university_compulsory' ? 'selected' : ''}>إجباري جامعة</option>
                            <option value="university_elective" ${subject.type === 'university_elective' ? 'selected' : ''}>مواد حرة</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="editSubjectIcon">الأيقونة</label>
                        <select id="editSubjectIcon">
                            <option value="fa-book" ${subject.icon === 'fa-book' ? 'selected' : ''}>كتاب</option>
                            <option value="fa-calculator" ${subject.icon === 'fa-calculator' ? 'selected' : ''}>آلة حاسبة</option>
                            <option value="fa-flask" ${subject.icon === 'fa-flask' ? 'selected' : ''}>مختبر</option>
                            <option value="fa-code" ${subject.icon === 'fa-code' ? 'selected' : ''}>برمجة</option>
                            <option value="fa-language" ${subject.icon === 'fa-language' ? 'selected' : ''}>لغة</option>
                            <option value="fa-university" ${subject.icon === 'fa-university' ? 'selected' : ''}>جامعة</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="editSubjectDescription">الوصف</label>
                        <textarea id="editSubjectDescription" rows="3">${subject.description || ''}</textarea>
                    </div>
                    
                    <div class="form-group">
                        <label for="editSubjectCategory">التصنيف</label>
                        <select id="editSubjectCategory">
                            <option value="engineering" ${subject.category === 'engineering' ? 'selected' : ''}>الهندسة</option>
                            <option value="science" ${subject.category === 'science' ? 'selected' : ''}>العلوم</option>
                            <option value="medical" ${subject.category === 'medical' ? 'selected' : ''}>الطبية</option>
                            <option value="humanities" ${subject.category === 'humanities' ? 'selected' : ''}>الإنسانية</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="editSubjectColor">اللون</label>
                        <input type="color" id="editSubjectColor" value="${subject.color || '#4A6CF7'}">
                    </div>
                    
                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary">حفظ التعديلات</button>
                        <button type="button" class="btn btn-secondary" onclick="app.closeModal()">إلغاء</button>
                    </div>
                </form>
            `;
            
            this.createModal(html);
            
            const form = document.getElementById('editSubjectForm');
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const updatedData = {
                    name: document.getElementById('editSubjectName').value,
                    type: document.getElementById('editSubjectType').value,
                    icon: document.getElementById('editSubjectIcon').value,
                    description: document.getElementById('editSubjectDescription').value,
                    category: document.getElementById('editSubjectCategory').value,
                    color: document.getElementById('editSubjectColor').value,
                    updatedAt: new Date()
                };
                
                try {
                    await this.db.collection('subjects').doc(subjectId).update(updatedData);
                    this.showNotification('تم تحديث المادة بنجاح', 'success');
                    this.closeModal();
                    await this.loadSubjectsList();
                } catch (error) {
                    this.showNotification('فشل تحديث المادة: ' + error.message, 'error');
                }
            });
            
        } catch (error) {
            this.showNotification('خطأ في تحميل بيانات المادة', 'error');
        }
    }

    async deleteSubject(subjectId) {
        if (!confirm('⚠️ هل أنت متأكد من حذف هذه المادة؟ سيتم حذف جميع ملفاتها أيضاً.')) {
            return;
        }
        
        try {
            const doc = await this.db.collection('subjects').doc(subjectId).get();
            if (!doc.exists) return;
            
            const subject = doc.data();
            
            const filesSnapshot = await this.db.collection('files')
                .where('subject', '==', subject.name)
                .get();
            
            const deletePromises = filesSnapshot.docs.map(doc => doc.ref.delete());
            await Promise.all(deletePromises);
            
            await this.db.collection('subjects').doc(subjectId).delete();
            
            this.showNotification('تم حذف المادة وملفاتها', 'success');
            await this.loadSubjectsList();
            
        } catch (error) {
            this.showNotification('فشل حذف المادة: ' + error.message, 'error');
        }
    }

    // ========== المواد المنتظرة (دليل المواد الصعبة) ==========
    async loadPendingSubjectsTab(container) {
        try {
            if (!await this.ensureFirebaseConnection()) {
                container.innerHTML = '<div class="error-state">تعذر الاتصال بقاعدة البيانات</div>';
                return;
            }

            const snapshot = await this.db.collection('difficult_subjects')
                .where('approved', '==', false)
                .orderBy('createdAt', 'desc')
                .get();

            if (snapshot.empty) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-check-circle"></i>
                        <p>لا توجد مواد منتظرة للمراجعة</p>
                    </div>
                `;
                return;
            }

            let html = `
                <style>
                    .pending-subjects-grid {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                        gap: 20px;
                        margin-top: 20px;
                    }
                    .pending-subject-card {
                        background: white;
                        border-radius: 16px;
                        padding: 20px;
                        box-shadow: 0 4px 10px rgba(0,0,0,0.03);
                        border: 1px solid var(--border);
                        transition: transform 0.2s;
                    }
                    .pending-subject-card:hover {
                        transform: translateY(-3px);
                        box-shadow: 0 10px 25px rgba(74,108,247,0.1);
                    }
                    .dark-theme .pending-subject-card {
                        background: #2d3748;
                        border-color: #4a5568;
                    }
                    .pending-subject-name {
                        font-size: 1.4rem;
                        font-weight: 700;
                        color: var(--dark);
                        margin-bottom: 10px;
                        display: flex;
                        align-items: center;
                        gap: 8px;
                    }
                    .pending-subject-date {
                        color: var(--gray);
                        font-size: 0.9rem;
                        margin-bottom: 15px;
                        display: flex;
                        align-items: center;
                        gap: 5px;
                    }
                    .pending-actions {
                        display: flex;
                        gap: 10px;
                        margin-top: 15px;
                    }
                    .btn-approve, .btn-reject {
                        flex: 1;
                        padding: 10px;
                        border: none;
                        border-radius: 8px;
                        font-weight: 600;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        gap: 8px;
                        transition: all 0.2s;
                    }
                    .btn-approve {
                        background: #2ECC71;
                        color: white;
                    }
                    .btn-approve:hover {
                        background: #27AE60;
                    }
                    .btn-reject {
                        background: #E74C3C;
                        color: white;
                    }
                    .btn-reject:hover {
                        background: #C0392B;
                    }
                </style>
                <h2 class="dashboard-title">
                    <i class="fas fa-clock"></i>
                    المواد المنتظرة (${snapshot.size})
                </h2>
                <div class="pending-subjects-grid">
            `;

            snapshot.forEach(doc => {
                const subject = doc.data();
                const date = subject.createdAt?.toDate ? 
                    subject.createdAt.toDate().toLocaleDateString('ar-SA') : 
                    'غير معروف';
                html += `
                    <div class="pending-subject-card">
                        <div class="pending-subject-name">
                            <i class="fas fa-book" style="color: var(--primary);"></i>
                            ${subject.name}
                        </div>
                        <div class="pending-subject-date">
                            <i class="fas fa-calendar-alt"></i>
                            ${date}
                        </div>
                        <div class="pending-actions">
                            <button class="btn-approve" data-id="${doc.id}">
                                <i class="fas fa-check"></i> موافقة
                            </button>
                            <button class="btn-reject" data-id="${doc.id}">
                                <i class="fas fa-times"></i> رفض
                            </button>
                        </div>
                    </div>
                `;
            });

            html += '</div>';
            container.innerHTML = html;

            // إضافة مستمعين للأزرار
            container.querySelectorAll('.btn-approve').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const id = btn.dataset.id;
                    await this.db.collection('difficult_subjects').doc(id).update({ approved: true });
                    this.showNotification('تمت الموافقة على المادة', 'success');
                    await this.loadPendingSubjectsTab(container); // إعادة تحميل القائمة
                });
            });

            container.querySelectorAll('.btn-reject').forEach(btn => {
                btn.addEventListener('click', async () => {
                    if (confirm('هل أنت متأكد من حذف هذه المادة؟')) {
                        const id = btn.dataset.id;
                        await this.db.collection('difficult_subjects').doc(id).delete();
                        this.showNotification('تم حذف المادة', 'success');
                        await this.loadPendingSubjectsTab(container);
                    }
                });
            });

        } catch (error) {
            console.error('❌ خطأ في تحميل المواد المنتظرة:', error);
            container.innerHTML = '<div class="error-state">خطأ في تحميل البيانات</div>';
        }
    }
    // ===== إدارة المواد الصعبة (كل المواد مع إمكانية التعديل والحذف) =====
async loadDifficultSubjectsTab(container) {
    try {
        if (!await this.ensureFirebaseConnection()) {
            container.innerHTML = '<div class="error-state">تعذر الاتصال بقاعدة البيانات</div>';
            return;
        }

        const snapshot = await this.db.collection('difficult_subjects')
            .orderBy('createdAt', 'desc')
            .get();

        if (snapshot.empty) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-database"></i>
                    <p>لا توجد مواد في قاعدة البيانات</p>
                </div>
            `;
            return;
        }

        let html = `
            <style>
                .difficult-subjects-table {
                    width: 100%;
                    border-collapse: collapse;
                    background: white;
                    border-radius: 16px;
                    overflow: hidden;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }
                .dark-theme .difficult-subjects-table {
                    background: #2d3748;
                }
                .difficult-subjects-table th {
                    background: #4A6CF7;
                    color: white;
                    padding: 12px;
                    font-weight: 600;
                }
                .difficult-subjects-table td {
                    padding: 12px;
                    border-bottom: 1px solid #edf2f7;
                    text-align: center;
                }
                .dark-theme .difficult-subjects-table td {
                    border-bottom-color: #4a5568;
                }
                .difficult-subjects-table tr:hover {
                    background: #f7fafc;
                }
                .dark-theme .difficult-subjects-table tr:hover {
                    background: #4a5568;
                }
                .status-badge-approved {
                    background: #2ECC71;
                    color: white;
                    padding: 4px 8px;
                    border-radius: 20px;
                    font-size: 0.8rem;
                }
                .status-badge-pending {
                    background: #F39C12;
                    color: white;
                    padding: 4px 8px;
                    border-radius: 20px;
                    font-size: 0.8rem;
                }
                .action-buttons {
                    display: flex;
                    gap: 8px;
                    justify-content: center;
                }
                .btn-icon-small {
                    background: none;
                    border: none;
                    color: var(--primary);
                    cursor: pointer;
                    font-size: 1.2rem;
                    padding: 4px 8px;
                    border-radius: 8px;
                    transition: background 0.2s;
                }
                .btn-icon-small:hover {
                    background: rgba(74,108,247,0.1);
                }
                .btn-icon-small.delete {
                    color: #E74C3C;
                }
                .btn-icon-small.delete:hover {
                    background: rgba(231,76,60,0.1);
                }
            </style>
            <h2 class="dashboard-title">
                <i class="fas fa-chart-bar"></i>
                إدارة المواد الصعبة (${snapshot.size})
            </h2>
            <div style="overflow-x: auto;">
                <table class="difficult-subjects-table">
                    <thead>
                        <tr>
                            <th>اسم المادة</th>
                            <th>الحالة</th>
                            <th>عدد المقيمين</th>
                            <th>الصعوبة</th>
                            <th>ساعات الدراسة</th>
                            <th>تعاون الدكاترة</th>
                            <th>البونص</th>
                            <th>تاريخ الإضافة</th>
                            <th>إجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        snapshot.forEach(doc => {
            const subject = doc.data();
            const date = subject.createdAt?.toDate ? 
                subject.createdAt.toDate().toLocaleDateString('ar-SA') : 
                'غير معروف';
            const approved = subject.approved || false;
            const statusClass = approved ? 'status-badge-approved' : 'status-badge-pending';
            const statusText = approved ? 'مقبولة' : 'قيد الانتظار';

            html += `
                <tr data-id="${doc.id}">
                    <td><strong>${subject.name}</strong></td>
                    <td><span class="${statusClass}">${statusText}</span></td>
                    <td>${subject.ratingsCount || 0}</td>
                    <td>${(subject.avgDifficulty || 0).toFixed(1)}</td>
                    <td>${(subject.avgHours || 0).toFixed(0)}</td>
                    <td>${(subject.avgCooperation || 0).toFixed(1)}</td>
                    <td>${(subject.avgBonus || 0).toFixed(1)}</td>
                    <td>${date}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon-small edit-difficult" data-id="${doc.id}" title="تعديل">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-icon-small delete delete-difficult" data-id="${doc.id}" title="حذف">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = html;

        // إضافة مستمعين لأزرار التعديل والحذف
        container.querySelectorAll('.edit-difficult').forEach(btn => {
            btn.addEventListener('click', () => this.editDifficultSubject(btn.dataset.id));
        });

        container.querySelectorAll('.delete-difficult').forEach(btn => {
            btn.addEventListener('click', () => this.deleteDifficultSubject(btn.dataset.id));
        });

    } catch (error) {
        console.error('❌ خطأ في تحميل المواد الصعبة:', error);
        container.innerHTML = '<div class="error-state">خطأ في تحميل البيانات</div>';
    }
}

// تعديل مادة صعبة
async editDifficultSubject(subjectId) {
    try {
        const doc = await this.db.collection('difficult_subjects').doc(subjectId).get();
        if (!doc.exists) {
            this.showNotification('المادة غير موجودة', 'error');
            return;
        }

        const subject = doc.data();

        const html = `
            <div class="modal-header">
                <h3><i class="fas fa-edit"></i> تعديل المادة: ${subject.name}</h3>
                <button class="modal-close" onclick="app.closeModal()">&times;</button>
            </div>
            <form id="editDifficultForm" class="admin-form" style="padding: 20px;">
                <div class="form-group">
                    <label for="editDifficultName">اسم المادة</label>
                    <input type="text" id="editDifficultName" value="${subject.name}" required>
                </div>
                <div class="form-group">
                    <label for="editDifficultApproved">الحالة</label>
                    <select id="editDifficultApproved">
                        <option value="true" ${subject.approved ? 'selected' : ''}>مقبولة</option>
                        <option value="false" ${!subject.approved ? 'selected' : ''}>قيد الانتظار</option>
                    </select>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="editDifficultAvgDifficulty">الصعوبة (متوسط)</label>
                        <input type="number" id="editDifficultAvgDifficulty" step="0.1" min="0" max="10" value="${subject.avgDifficulty || 0}">
                    </div>
                    <div class="form-group">
                        <label for="editDifficultAvgHours">ساعات الدراسة (متوسط)</label>
                        <input type="number" id="editDifficultAvgHours" step="1" min="0" max="200" value="${subject.avgHours || 0}">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="editDifficultAvgCooperation">تعاون الدكاترة (متوسط)</label>
                        <input type="number" id="editDifficultAvgCooperation" step="0.1" min="0" max="10" value="${subject.avgCooperation || 0}">
                    </div>
                    <div class="form-group">
                        <label for="editDifficultAvgBonus">البونص (متوسط)</label>
                        <input type="number" id="editDifficultAvgBonus" step="0.1" min="0" max="10" value="${subject.avgBonus || 0}">
                    </div>
                </div>
                <div class="form-group">
                    <label for="editDifficultRatingsCount">عدد المقيمين</label>
                    <input type="number" id="editDifficultRatingsCount" step="1" min="0" value="${subject.ratingsCount || 0}">
                </div>
                <div class="form-actions">
                    <button type="submit" class="btn btn-primary">
                        <i class="fas fa-save"></i> حفظ التعديلات
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="app.closeModal()">
                        <i class="fas fa-times"></i> إلغاء
                    </button>
                </div>
            </form>
        `;

        this.createModal(html);

        document.getElementById('editDifficultForm').addEventListener('submit', async (e) => {
            e.preventDefault();

            const updatedData = {
                name: document.getElementById('editDifficultName').value.trim(),
                approved: document.getElementById('editDifficultApproved').value === 'true',
                avgDifficulty: parseFloat(document.getElementById('editDifficultAvgDifficulty').value) || 0,
                avgHours: parseFloat(document.getElementById('editDifficultAvgHours').value) || 0,
                avgCooperation: parseFloat(document.getElementById('editDifficultAvgCooperation').value) || 0,
                avgBonus: parseFloat(document.getElementById('editDifficultAvgBonus').value) || 0,
                ratingsCount: parseInt(document.getElementById('editDifficultRatingsCount').value) || 0,
                updatedAt: new Date()
            };

            if (!updatedData.name) {
                this.showNotification('اسم المادة مطلوب', 'error');
                return;
            }

            try {
                this.showLoading('جاري حفظ التعديلات...');
                await this.db.collection('difficult_subjects').doc(subjectId).update(updatedData);
                this.showNotification('تم تحديث المادة بنجاح', 'success');
                this.closeModal();
                // إعادة تحميل التبويب الحالي
                await this.loadDifficultSubjectsTab(document.getElementById('dashboardMain'));
            } catch (error) {
                console.error('❌ خطأ في تحديث المادة:', error);
                this.showNotification('فشل التحديث: ' + error.message, 'error');
            } finally {
                this.hideLoading();
            }
        });

    } catch (error) {
        console.error('❌ خطأ في تحميل بيانات المادة للتعديل:', error);
        this.showNotification('حدث خطأ أثناء تحميل البيانات', 'error');
    }
}

// حذف مادة صعبة
async deleteDifficultSubject(subjectId) {
    if (!confirm('⚠️ هل أنت متأكد من حذف هذه المادة؟ لا يمكن التراجع عن هذا الإجراء.')) {
        return;
    }

    try {
        this.showLoading('جاري حذف المادة...');
        await this.db.collection('difficult_subjects').doc(subjectId).delete();
        this.showNotification('تم حذف المادة بنجاح', 'success');
        // إعادة تحميل التبويب الحالي
        await this.loadDifficultSubjectsTab(document.getElementById('dashboardMain'));
    } catch (error) {
        console.error('❌ خطأ في حذف المادة:', error);
        this.showNotification('فشل الحذف: ' + error.message, 'error');
    } finally {
        this.hideLoading();
    }
}

    async loadSettingsTab(container) {
        try {
            const savedSettings = this.getSettings();
            
            const html = `
                <style>
                    .settings-dashboard { padding: 24px; }
                    .settings-header { margin-bottom: 32px; }
                    .settings-title { font-size: 28px; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 12px; }
                    .settings-title i { color: #4A6CF7; }
                    
                    .settings-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin-bottom: 40px; }
                    .settings-card { background: white; border-radius: 24px; padding: 24px; box-shadow: 0 8px 30px rgba(0,0,0,0.03); border: 1px solid rgba(0,0,0,0.02); transition: all 0.3s; }
                    .settings-card:hover { box-shadow: 0 12px 40px rgba(74,108,247,0.08); transform: translateY(-2px); }
                    .settings-card h3 { font-size: 18px; font-weight: 700; color: #1a202c; display: flex; align-items: center; gap: 10px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #edf2f7; }
                    .settings-card h3 i { color: #4A6CF7; }
                    .settings-content { display: flex; flex-direction: column; gap: 20px; }
                    .form-group { display: flex; flex-direction: column; gap: 8px; }
                    .form-group label { font-size: 14px; font-weight: 600; color: #4a5568; display: flex; align-items: center; gap: 6px; }
                    
                    .toggle-switch { position: relative; display: inline-block; width: 52px; height: 28px; }
                    .toggle-switch input { opacity: 0; width: 0; height: 0; }
                    .toggle-switch label { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #cbd5e0; transition: .3s; border-radius: 34px; }
                    .toggle-switch label:before { position: absolute; content: ""; height: 22px; width: 22px; left: 3px; bottom: 3px; background-color: white; transition: .3s; border-radius: 50%; }
                    .toggle-switch input:checked + label { background-color: #4A6CF7; }
                    .toggle-switch input:checked + label:before { transform: translateX(24px); }
                    
                    .settings-card input:not([type="checkbox"]), 
                    .settings-card select, 
                    .settings-card textarea { width: 100%; padding: 12px 16px; border: 1px solid #e2e8f0; border-radius: 14px; font-size: 14px; background: #f9fbfd; transition: all 0.2s; }
                    .settings-card input:focus, 
                    .settings-card select:focus, 
                    .settings-card textarea:focus { border-color: #4A6CF7; box-shadow: 0 0 0 4px rgba(74,108,247,0.1); outline: none; background: white; }
                    
                    .stat-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px dashed #e2e8f0; }
                    .stat-row span:first-child { color: #4a5568; font-size: 14px; }
                    .stat-row strong { color: #1a202c; font-size: 16px; font-weight: 700; }
                    
                    .danger-zone { border: 1px solid #fed7d7; background: #fff5f5; }
                    .danger-zone h3 { color: #c53030; border-bottom-color: #fed7d7; }
                    .danger-zone h3 i { color: #c53030; }
                    
                    .btn { padding: 12px 24px; border-radius: 40px; border: none; font-weight: 600; font-size: 14px; display: inline-flex; align-items: center; gap: 8px; cursor: pointer; transition: all 0.2s; }
                    .btn-primary { background: linear-gradient(145deg, #4A6CF7, #6C63FF); color: white; box-shadow: 0 8px 16px rgba(74,108,247,0.2); }
                    .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(74,108,247,0.3); }
                    .btn-secondary { background: #edf2f7; color: #4a5568; }
                    .btn-secondary:hover { background: #e2e8f0; }
                    .btn-danger { background: #fc8181; color: white; }
                    .btn-danger:hover { background: #f56565; }
                    
                    .settings-actions { position: sticky; bottom: 24px; background: white; padding: 20px 32px; border-radius: 60px; box-shadow: 0 -4px 20px rgba(0,0,0,0.03), 0 8px 30px rgba(0,0,0,0.05); display: flex; justify-content: flex-end; gap: 16px; margin-top: 40px; border: 1px solid rgba(0,0,0,0.02); }
                    
                    .dark-theme .settings-card,
                    .dark-theme .settings-actions { background: #2d3748; border-color: #4a5568; }
                    .dark-theme .settings-card h3,
                    .dark-theme .stat-row strong { color: #f7fafc; }
                    .dark-theme .form-group label,
                    .dark-theme .stat-row span:first-child { color: #a0aec0; }
                    .dark-theme input:not([type="checkbox"]),
                    .dark-theme select,
                    .dark-theme textarea { background: #1a202c; border-color: #4a5568; color: #f7fafc; }
                </style>

                <div class="settings-dashboard">
                    <div class="settings-header">
                        <div class="settings-title">
                            <i class="fas fa-sliders-h"></i>
                            الإعدادات
                        </div>
                        <p style="color: #718096; margin-top: 8px;">خصص إعدادات المنصة حسب رغبتك</p>
                    </div>

                    <div class="settings-grid">
                        <!-- بطاقة المظهر -->
                        <div class="settings-card">
                            <h3><i class="fas fa-paint-brush"></i> المظهر</h3>
                            <div class="settings-content">
                                <div class="form-group">
                                    <label><i class="fas fa-moon"></i> الوضع الليلي</label>
                                    <div class="toggle-switch">
                                        <input type="checkbox" id="darkModeToggle" ${savedSettings.darkMode ? 'checked' : ''}>
                                        <label for="darkModeToggle"></label>
                                    </div>
                                    <small style="color: #718096;">تفعيل المظهر الداكن للمنصة</small>
                                </div>
                            </div>
                        </div>

                        <!-- بطاقة الإشعارات -->
                        <div class="settings-card">
                            <h3><i class="fas fa-bell"></i> الإشعارات</h3>
                            <div class="settings-content">
                                <div class="form-group">
                                    <label><i class="fas fa-bell"></i> تفعيل الإشعارات</label>
                                    <div class="toggle-switch">
                                        <input type="checkbox" id="notificationsToggle" ${savedSettings.notifications ? 'checked' : ''}>
                                        <label for="notificationsToggle"></label>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label><i class="fas fa-volume-up"></i> صوت الإشعار</label>
                                    <select id="notificationSound">
                                        <option value="default" ${savedSettings.sound === 'default' ? 'selected' : ''}>افتراضي</option>
                                        <option value="soft" ${savedSettings.sound === 'soft' ? 'selected' : ''}>ناعم</option>
                                        <option value="none" ${savedSettings.sound === 'none' ? 'selected' : ''}>بدون صوت</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <!-- بطاقة قاعدة البيانات -->
                        <div class="settings-card">
                            <h3><i class="fas fa-database"></i> قاعدة البيانات</h3>
                            <div class="settings-content">
                                <div class="stat-row">
                                    <span><i class="fas fa-book"></i> عدد المواد</span>
                                    <strong id="dbSubjectsCount">0</strong>
                                </div>
                                <div class="stat-row">
                                    <span><i class="fas fa-file"></i> عدد الملفات</span>
                                    <strong id="dbFilesCount">0</strong>
                                </div>
                                <div class="stat-row">
                                    <span><i class="fas fa-download"></i> إجمالي التحميلات</span>
                                    <strong id="dbDownloadsCount">0</strong>
                                </div>
                                <div style="display: flex; gap: 12px; margin-top: 16px;">
                                    <button class="btn btn-secondary" id="clearCacheBtn" style="flex: 1;">
                                        <i class="fas fa-trash"></i> مسح الكاش
                                    </button>
                                    <button class="btn btn-secondary" id="refreshStatsBtn" style="flex: 1;">
                                        <i class="fas fa-sync"></i> تحديث
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- بطاقة عامة -->
                        <div class="settings-card">
                            <h3><i class="fas fa-globe"></i> عام</h3>
                            <div class="settings-content">
                                <div class="form-group">
                                    <label><i class="fas fa-tag"></i> اسم الموقع</label>
                                    <input type="text" id="siteTitle" value="${savedSettings.siteTitle || 'just4just-JO'}">
                                </div>
                                <div class="form-group">
                                    <label><i class="fas fa-align-right"></i> وصف الموقع</label>
                                    <textarea id="siteDescription" rows="2">${savedSettings.siteDescription || 'منصة تعليمية تقدم أفضل الملفات التعليمية للطلاب الأردنيين'}</textarea>
                                </div>
                                <div class="form-group">
                                    <label><i class="fas fa-envelope"></i> البريد الإلكتروني للدعم</label>
                                    <input type="email" id="supportEmail" value="${savedSettings.supportEmail || 'support@just4just-jo.com'}">
                                </div>
                            </div>
                        </div>

                        <!-- بطاقة منطقة الخطر -->
                        <div class="settings-card danger-zone" style="grid-column: span 4;">
                            <h3><i class="fas fa-exclamation-triangle"></i> منطقة الخطر</h3>
                            <div class="settings-content" style="flex-direction: row; align-items: center; justify-content: space-between;">
                                <p style="color: #c53030; margin: 0;">هذه الإجراءات لا يمكن التراجع عنها</p>
                                <button class="btn btn-danger" id="resetSettingsBtn">
                                    <i class="fas fa-redo"></i> إعادة الإعدادات الافتراضية
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- شريط الإجراءات السفلي -->
                    <div class="settings-actions">
                        <button class="btn btn-primary" id="saveSettingsBtn">
                            <i class="fas fa-save"></i> حفظ الإعدادات
                        </button>
                        <button class="btn btn-secondary" id="cancelSettingsBtn">
                            <i class="fas fa-times"></i> إلغاء
                        </button>
                    </div>
                </div>
            `;

            container.innerHTML = html;

            await this.loadDatabaseStatsForSettings();
            this.initSettingsEvents();

        } catch (error) {
            console.error('❌ خطأ في تحميل الإعدادات:', error);
            container.innerHTML = `<div class="error-state">خطأ في تحميل الإعدادات: ${error.message}</div>`;
        }
    }

    async loadDatabaseStatsForSettings() {
        try {
            if (!this.db) await this.initializeFirebase();
            if (!this.db) return;

            const subjectsCount = await this.getCollectionCount('subjects');
            const filesCount = await this.getCollectionCount('files');
            const totalDownloads = await this.getTotalDownloads();

            const subjectsEl = document.getElementById('dbSubjectsCount');
            const filesEl = document.getElementById('dbFilesCount');
            const downloadsEl = document.getElementById('dbDownloadsCount');

            if (subjectsEl) subjectsEl.textContent = subjectsCount;
            if (filesEl) filesEl.textContent = filesCount;
            if (downloadsEl) downloadsEl.textContent = totalDownloads;
        } catch (error) {
            console.error('خطأ في تحميل إحصائيات قاعدة البيانات:', error);
        }
    }

    getSettings() {
        const defaultSettings = {
            darkMode: localStorage.getItem('theme') === 'dark',
            notifications: localStorage.getItem('notifications') !== 'false',
            sound: localStorage.getItem('notificationSound') || 'default',
            siteTitle: localStorage.getItem('siteTitle') || 'just4just-JO',
            siteDescription: localStorage.getItem('siteDescription') || 'منصة تعليمية تقدم أفضل الملفات التعليمية للطلاب الأردنيين',
            supportEmail: localStorage.getItem('supportEmail') || 'support@just4just-jo.com'
        };

        try {
            const saved = localStorage.getItem('appSettings');
            if (saved) {
                const parsed = JSON.parse(saved);
                return { ...defaultSettings, ...parsed };
            }
        } catch (e) {}
        
        return defaultSettings;
    }

    saveSettings() {
        const settings = {
            darkMode: document.getElementById('darkModeToggle')?.checked || false,
            notifications: document.getElementById('notificationsToggle')?.checked || false,
            sound: document.getElementById('notificationSound')?.value || 'default',
            siteTitle: document.getElementById('siteTitle')?.value || 'just4just-JO',
            siteDescription: document.getElementById('siteDescription')?.value || '',
            supportEmail: document.getElementById('supportEmail')?.value || ''
        };

        if (settings.darkMode) {
            document.body.classList.add('dark-theme');
            document.querySelector('.theme-toggle i')?.classList.replace('fa-moon', 'fa-sun');
        } else {
            document.body.classList.remove('dark-theme');
            document.querySelector('.theme-toggle i')?.classList.replace('fa-sun', 'fa-moon');
        }

        localStorage.setItem('theme', settings.darkMode ? 'dark' : 'light');
        localStorage.setItem('notifications', settings.notifications);
        localStorage.setItem('notificationSound', settings.sound);
        localStorage.setItem('siteTitle', settings.siteTitle);
        localStorage.setItem('siteDescription', settings.siteDescription);
        localStorage.setItem('supportEmail', settings.supportEmail);
        localStorage.setItem('appSettings', JSON.stringify(settings));

        document.title = settings.siteTitle;

        this.showNotification('تم حفظ الإعدادات بنجاح', 'success');
    }

    initSettingsEvents() {
        document.getElementById('saveSettingsBtn')?.addEventListener('click', () => this.saveSettings());
        document.getElementById('cancelSettingsBtn')?.addEventListener('click', () => this.switchTab('dashboard'));

        document.getElementById('clearCacheBtn')?.addEventListener('click', () => {
            if (confirm('سيتم مسح جميع البيانات المخزنة محلياً. هل أنت متأكد؟')) {
                this.clearCache();
                this.loadDatabaseStatsForSettings();
            }
        });

        document.getElementById('refreshStatsBtn')?.addEventListener('click', () => {
            this.loadDatabaseStatsForSettings();
            this.showNotification('تم تحديث الإحصائيات', 'success');
        });

        document.getElementById('resetSettingsBtn')?.addEventListener('click', () => {
            if (confirm('سيتم إعادة جميع الإعدادات إلى الوضع الافتراضي. هل أنت متأكد؟')) {
                localStorage.removeItem('appSettings');
                localStorage.removeItem('theme');
                localStorage.removeItem('notifications');
                localStorage.removeItem('notificationSound');
                localStorage.removeItem('siteTitle');
                localStorage.removeItem('siteDescription');
                localStorage.removeItem('supportEmail');
                
                this.showNotification('تم إعادة الإعدادات الافتراضية، سيتم تحديث الصفحة', 'success');
                setTimeout(() => location.reload(), 1500);
            }
        });

        document.getElementById('darkModeToggle')?.addEventListener('change', (e) => {
            document.body.classList.toggle('dark-theme', e.target.checked);
            const themeIcon = document.querySelector('.theme-toggle i');
            if (themeIcon) {
                themeIcon.className = e.target.checked ? 'fas fa-sun' : 'fas fa-moon';
            }
        });
    }

    clearCache() {
        const settingsKeys = ['theme', 'notifications', 'notificationSound', 'siteTitle', 'siteDescription', 'supportEmail', 'appSettings'];
        const keysToKeep = settingsKeys;
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && !keysToKeep.includes(key)) {
                localStorage.removeItem(key);
            }
        }
        
        this.showNotification('تم مسح الكاش بنجاح', 'success');
    }

    async logout() {
        try {
            await this.auth.signOut();
            location.reload();
        } catch (error) {
            this.showNotification('خطأ في تسجيل الخروج', 'error');
        }
    }

    // ===== أدوات مساعدة =====
    createModal(content) {
        const existingModal = document.querySelector('.custom-modal');
        if (existingModal) existingModal.remove();
        
        const modal = document.createElement('div');
        modal.className = 'custom-modal';
        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-container animate__animated animate__fadeInUp">
                ${content}
            </div>
        `;
        
        document.body.appendChild(modal);
        
        modal.querySelector('.modal-overlay').addEventListener('click', () => this.closeModal());
        
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        const modal = document.querySelector('.custom-modal');
        if (modal) {
            modal.querySelector('.modal-container').classList.add('animate__fadeOutDown');
            setTimeout(() => {
                modal.remove();
                document.body.style.overflow = '';
            }, 300);
        }
    }

    showLoading(message = 'جاري التحميل...') {
        this.hideLoading();
        
        const loading = document.createElement('div');
        loading.className = 'loading-overlay';
        loading.innerHTML = `
            <div class="loading-content">
                <div class="loader"></div>
                <p>${message}</p>
            </div>
        `;
        document.body.appendChild(loading);
    }

    hideLoading() {
        const loading = document.querySelector('.loading-overlay');
        if (loading) loading.remove();
    }

    showNotification(message, type = 'info') {
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notification => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }

    getErrorHTML(message) {
        return `
            <div class="error-state">
                <i class="fas fa-exclamation-circle"></i>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="app.switchTab('dashboard')">
                    العودة للرئيسية
                </button>
            </div>
        `;
    }
}

// ===== Subject Page Handler =====
class SubjectPageHandler {
    constructor() {
        this.subjectId = this.getSubjectIdFromURL();
        this.subject = null;
        this.files = [];
        
        if (this.isSubjectPage()) {
            this.init();
        }
    }

    isSubjectPage() {
        return !!document.querySelector('.subject-container');
    }

    getSubjectIdFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('id');
    }

    async init() {
        if (!this.subjectId) {
            this.showError('لم يتم تحديد المادة');
            return;
        }

        await this.waitForFirebase();
        await this.loadSubjectData();
        this.initCommon();
    }

    async waitForFirebase() {
        return new Promise((resolve) => {
            const checkFirebase = () => {
                if (firebase && firebase.apps && firebase.apps.length > 0) {
                    resolve();
                } else {
                    setTimeout(checkFirebase, 100);
                }
            };
            checkFirebase();
        });
    }

    async loadSubjectData() {
        try {
            setTimeout(() => {
                document.querySelector('.preloader')?.classList.add('hidden');
            }, 1000);

            if (!firebase || !firebase.apps || firebase.apps.length === 0) {
                this.showError('Firebase لم يتم تهيئته');
                return;
            }

            const db = firebase.firestore();
            
            const subjectDoc = await db.collection('subjects').doc(this.subjectId).get();
            
            if (!subjectDoc.exists) {
                this.showError('المادة غير موجودة');
                return;
            }

            this.subject = {
                id: subjectDoc.id,
                ...subjectDoc.data()
            };

            const filesSnapshot = await db.collection('files')
                .where('subject', '==', this.subject.name)
                .orderBy('createdAt', 'desc')
                .get();

            this.files = filesSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            this.renderSubjectPage();
            
            this.incrementViews();
            
        } catch (error) {
            console.error('❌ خطأ في تحميل بيانات المادة:', error);
            this.showError('تعذر تحميل بيانات المادة: ' + error.message);
        }
    }

    incrementViews() {
        try {
            const db = firebase.firestore();
            db.collection('subjects').doc(this.subjectId).update({
                views: firebase.firestore.FieldValue.increment(1)
            });
            
            if (window.app && typeof window.app.trackPageView === 'function') {
                window.app.trackPageView('subject', this.subjectId);
            }
        } catch (error) {
            console.error('❌ خطأ في زيادة عدد المشاهدات:', error);
        }
    }

    renderSubjectPage() {
        const container = document.getElementById('subjectContainer');
        if (!container) return;

        const typeText = this.subject.type === 'university_compulsory' ? 'إجباري جامعة' : 
                       this.subject.type === 'university_elective' ? 'مواد حرة' : 'مواد عامة';

        container.innerHTML = `
            <div class="subject-header animate__animated animate__fadeIn">
                <div class="subject-header-content">
                    <div class="subject-icon-large" style="background: ${this.subject.color || 'var(--primary)'}">
                        <i class="fas ${this.subject.icon || 'fa-book'}"></i>
                    </div>
                    <div class="subject-info">
                        <h1 class="subject-title">${this.subject.name}</h1>
                        <p class="subject-description">${this.subject.description || 'لا يوجد وصف'}</p>
                        <div class="subject-meta">
                            <span class="meta-item">
                                <i class="fas fa-file"></i>
                                ${this.subject.fileCount || 0} ملف
                            </span>
                            <span class="meta-item">
                                <i class="fas fa-download"></i>
                                ${this.subject.downloads || 0} تحميل
                            </span>
                            <span class="meta-item">
                                <i class="fas fa-eye"></i>
                                ${this.subject.views || 0} مشاهدة
                            </span>
                            <span class="meta-item">
                                <i class="fas ${this.subject.type === 'university_compulsory' ? 'fa-university' : 'fa-book-open'}"></i>
                                ${typeText}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="subject-files-section animate__animated animate__fadeInUp">
                <div class="section-header">
                    <h2 class="section-title">
                        <span class="title-decorator"></span>
                        ملفات المادة (${this.files.length})
                        <span class="title-decorator"></span>
                    </h2>
                    <p class="section-subtitle">جميع الملفات المتاحة لهذه المادة</p>
                </div>
                
                <div class="files-grid" id="subjectFilesGrid">
                    ${this.files.length > 0 ? this.files.map(file => `
                        <div class="file-card animate-on-scroll">
                            <div class="file-header">
                                <div class="file-icon">
                                    <i class="fas ${this.getFileIcon(file.type)}"></i>
                                </div>
                                <div class="file-info">
                                    <h3 class="file-name">${file.name}</h3>
                                    <div class="file-meta">
                                        <span><i class="fas fa-calendar"></i> ${this.formatDate(file.createdAt)}</span>
                                        <span><i class="fas fa-download"></i> ${file.downloads || 0}</span>
                                        <span><i class="fas fa-eye"></i> ${file.views || 0}</span>
                                    </div>
                                </div>
                            </div>
                            <p class="file-description">${file.description || 'ملف تعليمي مفيد للطلاب'}</p>
                            <div class="file-actions">
                                <button class="action-btn download-btn" data-id="${file.id}">
                                    <i class="fas fa-download"></i> تحميل
                                </button>
                                <button class="action-btn preview-btn" data-url="${file.url}">
                                    <i class="fas fa-eye"></i> معاينة
                                </button>
                            </div>
                        </div>
                    `).join('') : `
                        <div class="empty-state">
                            <i class="fas fa-file"></i>
                            <p>لا توجد ملفات لهذه المادة بعد</p>
                        </div>
                    `}
                </div>
            </div>
        `;

        document.title = `${this.subject.name} | just4just-JO`;

        this.initFileEvents();
    }

    getFileIcon(type) {
        const icons = {
            'pdf': 'fa-file-pdf',
            'doc': 'fa-file-word',
            'docx': 'fa-file-word',
            'ppt': 'fa-file-powerpoint',
            'pptx': 'fa-file-powerpoint',
            'xls': 'fa-file-excel',
            'xlsx': 'fa-file-excel',
            'zip': 'fa-file-archive',
            'rar': 'fa-file-archive',
            'jpg': 'fa-file-image',
            'png': 'fa-file-image',
            'mp4': 'fa-file-video',
            'mp3': 'fa-file-audio'
        };
        return icons[type?.toLowerCase()] || 'fa-file';
    }

    formatDate(date) {
        if (!date) return 'غير محدد';
        try {
            const d = date.toDate ? date.toDate() : new Date(date);
            return d.toLocaleDateString('ar-SA', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (e) {
            return 'غير محدد';
        }
    }

    initFileEvents() {
        document.querySelectorAll('.download-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.downloadFile(btn.dataset.id);
            });
        });
        
        document.querySelectorAll('.preview-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.previewFile(btn.dataset.url);
            });
        });
    }

    async downloadFile(fileId) {
        try {
            const db = firebase.firestore();
            const doc = await db.collection('files').doc(fileId).get();
            if (!doc.exists) {
                this.showNotification('الملف غير موجود', 'error');
                return;
            }
            
            const file = doc.data();
            
            await db.collection('files').doc(fileId).update({
                downloads: firebase.firestore.FieldValue.increment(1)
            });
            
            await db.collection('subjects').doc(this.subjectId).update({
                downloads: firebase.firestore.FieldValue.increment(1)
            });
            
            window.open(file.url, '_blank');
            
            this.showNotification('جاري تحميل الملف...', 'success');
            
        } catch (error) {
            console.error('❌ خطأ في تحميل الملف:', error);
            this.showNotification('تعذر تحميل الملف', 'error');
        }
    }

    previewFile(url) {
        window.open(url, '_blank');
    }

    showError(message) {
        const container = document.getElementById('subjectContainer');
        if (container) {
            container.innerHTML = `
                <div class="error-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>${message}</p>
                    <a href="/" class="btn btn-primary">العودة للرئيسية</a>
                </div>
            `;
        }
        
        setTimeout(() => {
            document.querySelector('.preloader')?.classList.add('hidden');
        }, 1000);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 100);
        
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        });
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.classList.remove('show');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }
}

// ===== GPA Calculator =====
class GPACalculator {
    constructor() {
        this.gradeSystem = {
            'A+': 4.2, 'A': 4.0, 'A-': 3.75,
            'B+': 3.5, 'B': 3.25, 'B-': 3.0,
            'C+': 2.95, 'C': 2.5, 'C-': 2.35,
            'D+': 2.30, 'D': 2.25, 'D-': 1.5,
            'F': 0.5
        };
        
        this.gradeSystemNormal = {
            'A': 4.0, 'A-': 3.75,
            'B+': 3.5, 'B': 3.25, 'B-': 3.0,
            'C+': 2.95, 'C': 2.5, 'C-': 2.25,
            'D+': 2.0, 'D': 2.75, 'D-': 1.5,
            'F': 0.5
        };
        
        this.currentGradeSystem = '4.2'; // '4.2' or '4.0'
        this.courses = [];
        this.courseId = 0;
        this.prevGPA = 0;
        this.prevHours = 0;
        this.usePreviousGPA = false;
        
        if (this.isGPAPage()) {
            this.init();
        }
    }

    isGPAPage() {
        return !!document.querySelector('.gpa-container');
    }

    init() {
        this.addCourse();
        this.initEvents();
        this.initPreviousGPAToggle();
        
        // إضافة حدث لزر تبديل نظام الدرجات
        const gradeBtn = document.getElementById('gradeSystemBtn');
        if (gradeBtn) {
            gradeBtn.addEventListener('click', () => this.toggleGradeSystem());
        }
    }

    initEvents() {
        document.getElementById('addCourse')?.addEventListener('click', () => this.addCourse());
        document.getElementById('calculateGPA')?.addEventListener('click', () => this.calculate());
        document.getElementById('resetCalculator')?.addEventListener('click', () => this.reset());
    }

    initPreviousGPAToggle() {
        const toggle = document.getElementById('enablePreviousGPA');
        const container = document.getElementById('previousInputsContainer');
        const gpaInput = document.getElementById('prevGPAInput');
        const hoursInput = document.getElementById('prevHoursInput');
        
        if (toggle) {
            toggle.addEventListener('change', () => {
                this.usePreviousGPA = toggle.checked;
                
                if (toggle.checked) {
                    container.classList.add('show');
                    this.updatePreviousGPA();
                } else {
                    container.classList.remove('show');
                    this.prevGPA = 0;
                    this.prevHours = 0;
                    if (gpaInput) gpaInput.value = '';
                    if (hoursInput) hoursInput.value = '';
                }
            });
        }
        
        if (gpaInput) {
            gpaInput.addEventListener('input', (e) => {
                this.validateGPAInput(e.target);
            });
            
            gpaInput.addEventListener('blur', (e) => {
                this.formatGPAInput(e.target);
            });
        }
        
        if (hoursInput) {
            hoursInput.addEventListener('input', (e) => {
                this.validateHoursInput(e.target);
                this.updatePreviousGPA();
            });
        }
    }

    validateGPAInput(input) {
        let value = input.value.trim();
        
        // استبدال الفاصلة العربية بنقطة
        value = value.replace(/،/g, '.');
        
        // السماح فقط بالأرقام ونقطة عشرية واحدة
        value = value.replace(/[^\d.]/g, '');
        
        // منع أكثر من نقطة عشرية
        const dotCount = (value.match(/\./g) || []).length;
        if (dotCount > 1) {
            const parts = value.split('.');
            value = parts[0] + '.' + parts.slice(1).join('');
        }
        
        // التأكد من عدم بدء القيمة بنقطة
        if (value.startsWith('.')) {
            value = '0' + value;
        }
        
        // تقييد القيمة بين 0 و 4.2
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
            if (numValue > 4.2) {
                value = '4.2';
            } else if (numValue < 0) {
                value = '0';
            }
        }
        
        input.value = value;
        this.updatePreviousGPA();
    }

    formatGPAInput(input) {
        let value = input.value.trim();
        if (value === '') {
            input.style.borderColor = '';
            input.style.boxShadow = '';
            return;
        }
        
        // تحويل الفاصلة إلى نقطة للتقييم العددي
        const normalized = value.replace(/،/g, '.');
        const numValue = parseFloat(normalized);
        
        if (isNaN(numValue)) {
            input.style.borderColor = '#ff6b6b';
            input.style.boxShadow = '0 0 0 4px rgba(255, 107, 107, 0.15)';
            return;
        }
        
        // تنسيق القيمة برقمين عشريين
        let formatted = numValue.toFixed(2);
        input.value = formatted;
        input.style.borderColor = '';
        input.style.boxShadow = '';
        
        this.updatePreviousGPA();
    }

    validateHoursInput(input) {
        let value = input.value;
        value = value.replace(/\D/g, '');
        
        const numValue = parseInt(value) || 0;
        if (numValue > 999) {
            value = '999';
        }
        
        if (numValue < 0) {
            value = '0';
        }
        
        input.value = value;
        
        this.validatePreviousInputs();
    }

    validatePreviousInputs() {
        const gpaInput = document.getElementById('prevGPAInput');
        const hoursInput = document.getElementById('prevHoursInput');
        
        if (!gpaInput || !hoursInput) return;
        
        gpaInput.style.borderColor = '';
        gpaInput.style.boxShadow = '';
        hoursInput.style.borderColor = '';
        hoursInput.style.boxShadow = '';
        
        const gpaValue = gpaInput.value.trim();
        if (gpaValue !== '') {
            const numGPA = parseFloat(gpaValue.replace(/،|,/g, '.'));
            if (!isNaN(numGPA)) {
                if (numGPA > 4.2) {
                    gpaInput.style.borderColor = '#ff6b6b';
                    gpaInput.style.boxShadow = '0 0 0 4px rgba(255, 107, 107, 0.15)';
                }
            }
        }
        
        const hoursValue = hoursInput.value.trim();
        if (hoursValue !== '') {
            const numHours = parseInt(hoursValue);
            if (!isNaN(numHours)) {
                if (numHours > 200) {
                    this.showToast('عدد الساعات كبير جداً', 'warning');
                    hoursInput.style.borderColor = '#ff6b6b';
                    hoursInput.style.boxShadow = '0 0 0 4px rgba(255, 107, 107, 0.15)';
                }
            }
        }
    }

    updatePreviousGPA() {
        const gpaInput = document.getElementById('prevGPAInput');
        const hoursInput = document.getElementById('prevHoursInput');
        
        if (gpaInput) {
            const gpaValue = gpaInput.value.trim();
            if (gpaValue === '') {
                this.prevGPA = 0;
            } else {
                const normalizedValue = gpaValue.replace(/،|,/g, '.');
                this.prevGPA = parseFloat(normalizedValue) || 0;
            }
        }
        
        if (hoursInput) {
            const hoursValue = hoursInput.value.trim();
            this.prevHours = parseInt(hoursValue) || 0;
        }
    }

    addCourse() {
        const course = {
            id: ++this.courseId,
            name: `المادة ${this.courseId}`,
            hours: 3,
            grade: 'A'
        };
        
        this.courses.push(course);
        this.renderCourses();
    }

    removeCourse(id) {
        this.courses = this.courses.filter(course => course.id !== id);
        this.renderCourses();
    }

    updateCourse(id, field, value) {
        const course = this.courses.find(c => c.id === id);
        if (course) {
            course[field] = value;
        }
    }

    renderCourses() {
        const container = document.getElementById('coursesList');
        if (!container) return;
        
        container.innerHTML = '';
        
        // اختيار نظام الدرجات الحالي
        const currentSystem = this.currentGradeSystem === '4.2' ? this.gradeSystem : this.gradeSystemNormal;
        
        this.courses.forEach(course => {
            const courseElement = document.createElement('div');
            courseElement.className = 'course-item animate__animated animate__fadeIn';
            courseElement.innerHTML = `
                <input type="text" 
                       class="course-name" 
                       value="${course.name}" 
                       placeholder="اسم المادة"
                       onchange="gpaCalculator.updateCourse(${course.id}, 'name', this.value)">
                
                <input type="number" 
                       min="1" 
                       max="10" 
                       value="${course.hours}" 
                       placeholder="الساعات"
                       onchange="gpaCalculator.updateCourse(${course.id}, 'hours', parseInt(this.value))">
                
                <select onchange="gpaCalculator.updateCourse(${course.id}, 'grade', this.value)">
                    ${Object.entries(currentSystem).map(([grade, points]) => `
                        <option value="${grade}" ${course.grade === grade ? 'selected' : ''}>
                            ${grade}
                        </option>
                    `).join('')}
                </select>
                
                <button class="remove-course" onclick="gpaCalculator.removeCourse(${course.id})">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            
            container.appendChild(courseElement);
        });
    }

    // دوال تبديل نظام الدرجات
    toggleGradeSystem() {
        // تبديل النظام
        this.currentGradeSystem = this.currentGradeSystem === '4.2' ? '4.0' : '4.2';
        
        // تحديث نص الزر
        const btn = document.getElementById('gradeSystemBtn');
        if (btn) {
            const span = btn.querySelector('span');
            if (span) span.textContent = this.currentGradeSystem;
            
            const hint = document.querySelector('.toggle-hint');
            if (hint) hint.textContent = this.currentGradeSystem === '4.2' ? '(مع A+)' : '(بدون A+)';
        }
        
        // تحديث قيم الدرجات في المواد الحالية
        this.updateAllCoursesGrades();
        
        // إعادة رسم المواد
        this.renderCourses();
        
        // إشعار
        this.showToast(`تم التبديل إلى نظام ${this.currentGradeSystem}`, 'info');
    }

    updateAllCoursesGrades() {
        // إذا كان النظام 4.0، نحول أي A+ إلى A
        if (this.currentGradeSystem === '4.0') {
            this.courses.forEach(course => {
                if (course.grade === 'A+') {
                    course.grade = 'A';
                }
            });
        }
        // إذا كان النظام 4.2، لا نحتاج لتغيير شيء لأن A+ موجود
    }

    calculate() {
        let semesterHours = 0;
        let semesterPoints = 0;

        let hasValidCourses = false;
        this.courses.forEach(course => {
            const hours = parseInt(course.hours) || 0;
            // استخدم النظام الحالي للحصول على النقاط
            const currentSystem = this.currentGradeSystem === '4.2' ? this.gradeSystem : this.gradeSystemNormal;
            const gradePoints = currentSystem[course.grade] || 0;
            
            if (hours > 0 && gradePoints > 0 && course.name.trim() !== '') {
                hasValidCourses = true;
                const coursePoints = hours * gradePoints;
                semesterHours += hours;
                semesterPoints += coursePoints;
            }
        });

        if (!hasValidCourses) {
            this.showToast('يرجى إدخال بيانات صحيحة للمواد', 'warning');
            return;
        }

        const semesterGPA = semesterHours > 0 ? (semesterPoints / semesterHours) : 0;

        let cumulativeGPA = semesterGPA;
        let totalHours = semesterHours;
        let totalPoints = semesterPoints;
        let hasPreviousData = false;

        if (this.usePreviousGPA && this.prevHours > 0 && this.prevGPA > 0) {
            hasPreviousData = true;
            totalHours = this.prevHours + semesterHours;
            totalPoints = (this.prevGPA * this.prevHours) + semesterPoints;
            cumulativeGPA = totalHours > 0 ? (totalPoints / totalHours) : 0;
        }

        this.displayResults({
            semesterHours,
            semesterPoints,
            semesterGPA,
            totalHours,
            totalPoints,
            cumulativeGPA,
            hasPreviousData
        });

        this.celebrate(cumulativeGPA);
    }

    displayResults(results) {
        const totalHoursEl = document.getElementById('totalHours');
        const totalPointsEl = document.getElementById('totalPoints');
        const cumulativeGPAEl = document.getElementById('cumulativeGPA');
        const semesterGPAEl = document.getElementById('semesterGPA');
        
        if (totalHoursEl) totalHoursEl.textContent = results.totalHours;
        if (totalPointsEl) totalPointsEl.textContent = results.totalPoints.toFixed(2);
        if (cumulativeGPAEl) cumulativeGPAEl.textContent = results.cumulativeGPA.toFixed(2);
        if (semesterGPAEl) semesterGPAEl.textContent = results.semesterGPA.toFixed(2);

        const existingNote = document.querySelector('.gpa-calculation-note');
        if (existingNote) existingNote.remove();
        
        if (results.hasPreviousData) {
            const note = document.createElement('div');
            note.className = 'gpa-calculation-note';
            note.innerHTML = `
                <i class="fas fa-calculator"></i>
                <div class="note-content">
                    <p>تم حساب المعدل التراكمي النهائي بناءً على:</p>
                    <div class="note-details">
                        <span>${this.prevHours} ساعة سابقة بمعدل ${this.prevGPA.toFixed(2)}</span>
                        <span>+</span>
                        <span>${results.semesterHours} ساعة فصلية بمعدل ${results.semesterGPA.toFixed(2)}</span>
                    </div>
                </div>
            `;
            
            const resultsSection = document.getElementById('resultsSection');
            if (resultsSection) {
                resultsSection.appendChild(note);
            }
        }

        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection) {
            resultsSection.classList.add('show');
            this.createChart(results.cumulativeGPA);
            this.animateResults();
        }
    }

    animateResults() {
        const resultCards = document.querySelectorAll('.result-card');
        resultCards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
            card.classList.add('animate__animated', 'animate__bounceIn');
        });
        
        const values = document.querySelectorAll('.result-value');
        values.forEach(value => {
            this.animateValue(value);
        });
    }

    animateValue(element) {
        const target = parseFloat(element.textContent);
        let current = 0;
        const increment = target / 50;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = current.toFixed(2);
        }, 20);
    }

    createChart(gpa) {
        const chartContainer = document.getElementById('gpaChart');
        if (!chartContainer) return;
        
        const maxGPA = 4.2;
        const percentage = (gpa / maxGPA) * 100;
        
        const chartHTML = `
            <div class="chart-container">
                <div class="chart-bar" style="height: ${percentage}%">
                    <div class="chart-value">${gpa.toFixed(2)}</div>
                    <div class="chart-label">المعدل</div>
                </div>
                
                <div class="chart-bar" style="height: ${(3.5 / maxGPA) * 100}%">
                    <div class="chart-value">3.50</div>
                    <div class="chart-label">جيد جداً</div>
                </div>
                
                <div class="chart-bar" style="height: ${(2.5 / maxGPA) * 100}%">
                    <div class="chart-value">2.50</div>
                    <div class="chart-label">جيد</div>
                </div>
                
                <div class="chart-bar" style="height: ${(2.0 / maxGPA) * 100}%">
                    <div class="chart-value">2.00</div>
                    <div class="chart-label">مقبول</div>
                </div>
            </div>
            
            <div class="chart-scale">
                <div class="scale-item">0.00</div>
                <div class="scale-item">1.05</div>
                <div class="scale-item">2.10</div>
                <div class="scale-item">3.15</div>
                <div class="scale-item">4.20</div>
            </div>
        `;
        
        chartContainer.innerHTML = chartHTML;
    }

    celebrate(gpa) {
        this.createConfetti();
        this.showCongratulation(gpa);
    }

    createConfetti() {
        const colors = ['#4A6CF7', '#6C63FF', '#FF6B8B', '#2ECC71', '#F39C12'];
        
        for (let i = 0; i < 80; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = '-10px';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.position = 'fixed';
            confetti.style.zIndex = '9999';
            confetti.style.borderRadius = '2px';
            confetti.style.pointerEvents = 'none';
            
            document.body.appendChild(confetti);
            
            const animation = confetti.animate([
                { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
                { transform: `translateY(${window.innerHeight}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
            ], {
                duration: Math.random() * 3000 + 2000,
                easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)'
            });
            
            animation.onfinish = () => confetti.remove();
        }
    }

    showCongratulation(gpa) {
        let message = '';
        let emoji = '🎉';
        
        if (gpa >= 4) {
            message = 'متميز! معدلك رائع 🏆';
            emoji = '🏆';
        } else if (gpa >= 3.5) {
            message = 'معدلك ممتاز! استمر في التميز ⭐';
            emoji = '⭐';
        } else if (gpa >= 3.0) {
            message = 'معدلك جيد جداً! استمر في التميز ⭐';
            emoji = '⭐';
        } else if (gpa >= 2.0) {
            message = 'مقبول! يمكنك التحسن في الفصل القادم 👍';
            emoji = '👍';
        } else {
            message = 'حاول أكثر في الفصل القادم 💪';
            emoji = '💪';
        }
        
        this.showToast(message, 'success', 3000, emoji);
    }

    showToast(message, type = 'info', duration = 3000, emoji = '') {
        const toast = document.createElement('div');
        toast.className = 'custom-toast';
        toast.innerHTML = `
            <div class="toast-emoji">${emoji}</div>
            <div class="toast-message">${message}</div>
            <button class="toast-close">&times;</button>
        `;
        
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'linear-gradient(135deg, #2ECC71, #27AE60)' : 
                         type === 'warning' ? 'linear-gradient(135deg, #F39C12, #E67E22)' : 
                         'linear-gradient(135deg, #3498DB, #2980B9)'};
            color: white;
            padding: 16px 20px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            gap: 15px;
            z-index: 10000;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
            transform: translateX(150%);
            transition: transform 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            max-width: 400px;
        `;
        
        toast.querySelector('.toast-emoji').style.cssText = `
            font-size: 1.5rem;
        `;
        
        toast.querySelector('.toast-message').style.cssText = `
            flex: 1;
            font-size: 0.95rem;
            font-weight: 500;
        `;
        
        toast.querySelector('.toast-close').style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
            opacity: 0.7;
            transition: opacity 0.3s;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
        `;
        
        toast.querySelector('.toast-close').addEventListener('mouseover', function() {
            this.style.opacity = '1';
            this.style.background = 'rgba(255, 255, 255, 0.2)';
        });
        
        toast.querySelector('.toast-close').addEventListener('mouseout', function() {
            this.style.opacity = '0.7';
            this.style.background = 'none';
        });
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 100);
        
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.style.transform = 'translateX(150%)';
            setTimeout(() => toast.remove(), 400);
        });
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.transform = 'translateX(150%)';
                setTimeout(() => toast.remove(), 400);
            }
        }, duration);
    }

    reset() {
        if (confirm('هل أنت متأكد من إعادة تعيين جميع البيانات؟')) {
            this.courses = [];
            this.courseId = 0;
            this.prevGPA = 0;
            this.prevHours = 0;
            this.usePreviousGPA = false;
            
            // إعادة تعيين نظام الدرجات إلى 4.2
            this.currentGradeSystem = '4.2';
            const btn = document.getElementById('gradeSystemBtn');
            if (btn) {
                const span = btn.querySelector('span');
                if (span) span.textContent = '4.2';
                const hint = document.querySelector('.toggle-hint');
                if (hint) hint.textContent = '(مع A+)';
            }
            
            this.addCourse();
            
            const toggle = document.getElementById('enablePreviousGPA');
            if (toggle) toggle.checked = false;
            
            const gpaInput = document.getElementById('prevGPAInput');
            const hoursInput = document.getElementById('prevHoursInput');
            const container = document.getElementById('previousInputsContainer');
            
            if (gpaInput) gpaInput.value = '';
            if (hoursInput) hoursInput.value = '';
            if (container) container.classList.remove('show');
            
            if (gpaInput) {
                gpaInput.style.borderColor = '';
                gpaInput.style.boxShadow = '';
            }
            if (hoursInput) {
                hoursInput.style.borderColor = '';
                hoursInput.style.boxShadow = '';
            }
            
            document.getElementById('totalHours').textContent = '0';
            document.getElementById('totalPoints').textContent = '0.00';
            document.getElementById('cumulativeGPA').textContent = '0.00';
            document.getElementById('semesterGPA').textContent = '0.00';
            
            document.querySelector('.gpa-calculation-note')?.remove();
            
            const resultsSection = document.getElementById('resultsSection');
            if (resultsSection) {
                resultsSection.classList.remove('show');
            }
            
            document.getElementById('gpaChart').innerHTML = '<p class="chart-placeholder">سيظهر الرسم البياني هنا بعد الحساب</p>';
            
            document.querySelectorAll('.confetti').forEach(confetti => confetti.remove());
            
            this.showToast('تمت إعادة التعيين بنجاح', 'info');
        }
    }
}

// ===== دليل المواد الصعبة =====
// ===== دليل المواد الصعبة =====
class DifficultGuide {
    constructor() {
        this.db = firebase.firestore();
        this.subjects = [];
        this.ratedSubjects = this.loadRatedSubjects(); // { subjectId: count }
        this.currentUniversity = 'all';
        this.init();
    }

    // تحميل المواد المُقيّمة من localStorage
    loadRatedSubjects() {
        try {
            const data = localStorage.getItem('difficult_guide_ratings');
            return data ? JSON.parse(data) : {};
        } catch (e) {
            return {};
        }
    }

    // حفظ حالة التقييم
    saveRatedSubjects() {
        localStorage.setItem('difficult_guide_ratings', JSON.stringify(this.ratedSubjects));
    }

    // التحقق مما إذا كان الجهاز يمكنه تقييم المادة (أقل من مرتين)
    canRate(subjectId) {
        return !this.ratedSubjects[subjectId] || this.ratedSubjects[subjectId] < 2;
    }

    // تسجيل تقييم جديد للجهاز
    registerRating(subjectId) {
        this.ratedSubjects[subjectId] = (this.ratedSubjects[subjectId] || 0) + 1;
        this.saveRatedSubjects();
    }

    async init() {
        await this.loadApprovedSubjects();
        this.render();
        this.setupEventListeners();
    }

    async loadApprovedSubjects(university = 'all') {
        try {
            let query = this.db.collection('difficult_subjects').where('approved', '==', true);
            
            if (university !== 'all') {
                query = query.where('university', '==', university);
            }
            
            // ترتيب حسب اسم المادة
            query = query.orderBy('name', 'asc');
            
            const snapshot = await query.get();
            this.subjects = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('❌ خطأ في تحميل المواد:', error);
            // إذا كان الخطأ بسبب عدم وجود فهرس، نعرض رسالة للمستخدم
            if (error.code === 'failed-precondition' || error.message.includes('index')) {
                this.showFilterMessage('تحتاج إلى إنشاء فهرس. يرجى التواصل مع المشرف.', 'error');
            } else {
                this.showFilterMessage('فشل تحميل المواد', 'error');
            }
        }
    }

    showFilterMessage(text, type) {
        const container = document.getElementById('subjectsList');
        if (container) {
            container.innerHTML = `
                <div class="message ${type}" style="grid-column: 1/-1; text-align: center; padding: 20px;">
                    ${text}
                </div>
            `;
        }
    }

    render() {
        const container = document.getElementById('subjectsList');
        if (!container) return;

        if (this.subjects.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="grid-column: 1/-1; text-align: center; padding: 60px;">
                    <i class="fas fa-smile" style="font-size: 4rem; color: var(--gray);"></i>
                    <p style="margin-top: 20px; font-size: 1.2rem;">لا توجد مواد بعد، أضف أول مادة!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.subjects.map(subject => {
            const canRate = this.canRate(subject.id);
            const ratingsCount = subject.ratingsCount || 0;
            return `
                <div class="subject-card" data-id="${subject.id}">
                    <h3>${subject.name}</h3>
                    <div class="university-badge">
                        <i class="fas fa-university"></i> ${subject.university || 'غير محدد'}
                    </div>
                    <div class="rating-stats">
                        <div class="stat-item">
                            <div class="label">الصعوبة</div>
                            <div class="value">${(subject.avgDifficulty || 0).toFixed(1)}</div>
                        </div>
                        <div class="stat-item">
                            <div class="label">ساعات الدراسة</div>
                            <div class="value">${(subject.avgHours || 0).toFixed(0)}</div>
                        </div>
                        <div class="stat-item">
                            <div class="label">تعاون الدكاترة</div>
                            <div class="value">${(subject.avgCooperation || 0).toFixed(1)}</div>
                        </div>
                        <div class="stat-item">
                            <div class="label">البونص</div>
                            <div class="value">${(subject.avgBonus || 0).toFixed(1)}</div>
                        </div>
                    </div>
                    <div class="rating-count">عدد المقيمين: ${ratingsCount}</div>
                    
                    <div class="rate-section">
                        <div class="rate-title">
                            <i class="fas fa-star"></i>
                            ${canRate ? 'قم بتقييم المادة' : 'لقد قيمت هذه المادة مرتين'}
                        </div>
                        ${canRate ? `
                            <div class="rating-sliders">
                                <div class="slider-group">
                                    <label>الصعوبة (1-10): <span class="slider-value" id="diffVal-${subject.id}">5</span></label>
                                    <input type="range" min="1" max="10" value="5" class="difficulty-slider" data-subject="${subject.id}" data-field="diff">
                                </div>
                                <div class="slider-group">
                                    <label>عدد ساعات الدراسة بالفصل: <span class="slider-value" id="hoursVal-${subject.id}">100</span></label>
                                    <input type="range" min="1" max="200" value="100" class="hours-slider" data-subject="${subject.id}" data-field="hours">
                                </div>
                                <div class="slider-group">
                                    <label>تعاون الدكاترة (1-10): <span class="slider-value" id="coopVal-${subject.id}">5</span></label>
                                    <input type="range" min="1" max="10" value="5" class="cooperation-slider" data-subject="${subject.id}" data-field="coop">
                                </div>
                                <div class="slider-group">
                                    <label>البونص (1-10): <span class="slider-value" id="bonusVal-${subject.id}">5</span></label>
                                    <input type="range" min="1" max="10" value="5" class="bonus-slider" data-subject="${subject.id}" data-field="bonus">
                                </div>
                            </div>
                            <div class="rate-actions">
                                <button class="btn-rate" data-submit="${subject.id}">إرسال التقييم</button>
                            </div>
                            <div id="msg-${subject.id}" class="message" style="display: none;"></div>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');

        // إضافة مستمعين للسلايدرات لعرض القيم
        document.querySelectorAll('input[type=range]').forEach(slider => {
            const subjectId = slider.dataset.subject;
            const field = slider.dataset.field; // 'diff', 'hours', 'coop', 'bonus'
            const valueSpan = document.getElementById(`${field}Val-${subjectId}`);
            if (valueSpan) {
                slider.addEventListener('input', (e) => {
                    valueSpan.textContent = e.target.value;
                });
            } else {
                console.warn(`⚠️ عنصر العرض غير موجود: ${field}Val-${subjectId}`);
            }
        });

        // إضافة مستمعين لأزرار التقييم
        document.querySelectorAll('.btn-rate').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const subjectId = btn.dataset.submit;
                await this.submitRating(subjectId);
            });
        });
    }

    async submitRating(subjectId) {
        if (!this.canRate(subjectId)) {
            this.showMessageForSubject(subjectId, 'لا يمكنك تقييم هذه المادة أكثر من مرتين', 'error');
            return;
        }

        // جمع القيم من السلايدرات
        const difficulty = parseInt(document.querySelector(`.difficulty-slider[data-subject="${subjectId}"]`).value);
        const hours = parseInt(document.querySelector(`.hours-slider[data-subject="${subjectId}"]`).value);
        const cooperation = parseInt(document.querySelector(`.cooperation-slider[data-subject="${subjectId}"]`).value);
        const bonus = parseInt(document.querySelector(`.bonus-slider[data-subject="${subjectId}"]`).value);

        try {
            // جلب المادة الحالية
            const subjectRef = this.db.collection('difficult_subjects').doc(subjectId);
            const subjectDoc = await subjectRef.get();
            if (!subjectDoc.exists) {
                this.showMessageForSubject(subjectId, 'المادة غير موجودة', 'error');
                return;
            }

            const data = subjectDoc.data();
            const oldCount = data.ratingsCount || 0;
            const oldAvgDifficulty = data.avgDifficulty || 0;
            const oldAvgHours = data.avgHours || 0;
            const oldAvgCooperation = data.avgCooperation || 0;
            const oldAvgBonus = data.avgBonus || 0;

            // حساب المتوسط الجديد (معادلة المتوسط المتحرك)
            const newCount = oldCount + 1;
            const newAvgDifficulty = (oldAvgDifficulty * oldCount + difficulty) / newCount;
            const newAvgHours = (oldAvgHours * oldCount + hours) / newCount;
            const newAvgCooperation = (oldAvgCooperation * oldCount + cooperation) / newCount;
            const newAvgBonus = (oldAvgBonus * oldCount + bonus) / newCount;

            await subjectRef.update({
                ratingsCount: newCount,
                avgDifficulty: newAvgDifficulty,
                avgHours: newAvgHours,
                avgCooperation: newAvgCooperation,
                avgBonus: newAvgBonus
            });

            // تحديث التخزين المحلي
            this.registerRating(subjectId);

            this.showMessageForSubject(subjectId, 'تم إرسال تقييمك بنجاح!', 'success');
            
            // إعادة تحميل المواد لتحديث الإحصائيات
            setTimeout(() => {
                this.loadApprovedSubjects(this.currentUniversity).then(() => this.render());
            }, 1000);

        } catch (error) {
            console.error('❌ خطأ في إرسال التقييم:', error);
            if (error.code === 'permission-denied') {
                this.showMessageForSubject(subjectId, 'ليس لديك صلاحية للتقييم (قد تكون قمت بالتقييم مرتين أو هناك مشكلة في القواعد)', 'error');
            } else {
                this.showMessageForSubject(subjectId, 'حدث خطأ: ' + error.message, 'error');
            }
        }
    }

    showMessageForSubject(subjectId, text, type) {
        const msgDiv = document.getElementById(`msg-${subjectId}`);
        if (msgDiv) {
            msgDiv.textContent = text;
            msgDiv.className = `message ${type}`;
            msgDiv.style.display = 'block';
            setTimeout(() => {
                msgDiv.style.display = 'none';
            }, 3000);
        }
    }

 setupEventListeners() {
    // فلتر الجامعة
    const filterBtn = document.getElementById('applyFilter');
    const universitySelect = document.getElementById('universityFilter');
    
    if (filterBtn && universitySelect) {
        filterBtn.addEventListener('click', async () => {
            this.currentUniversity = universitySelect.value;
            await this.loadApprovedSubjects(this.currentUniversity);
            this.render();
        });
    }

    // إضافة مادة جديدة
    const addBtn = document.getElementById('addSubjectBtn');
    const newSubjectInput = document.getElementById('newSubjectName');
    const universityInput = document.getElementById('newSubjectUniversity');
    const addMessage = document.getElementById('addMessage');

    if (addBtn && newSubjectInput && universityInput) {
        addBtn.addEventListener('click', async () => {
            // تعطيل الزر لمنع النقرات المتعددة
            addBtn.disabled = true;
            addBtn.style.opacity = '0.5';
            addBtn.style.cursor = 'not-allowed';
            
            const name = newSubjectInput.value.trim();
            const university = universityInput.value;

            if (!name) {
                addMessage.textContent = 'الرجاء إدخال اسم المادة';
                addMessage.className = 'message error';
                addMessage.style.display = 'block';
                setTimeout(() => addMessage.style.display = 'none', 3000);
                // إعادة تمكين الزر
                addBtn.disabled = false;
                addBtn.style.opacity = '1';
                addBtn.style.cursor = 'pointer';
                return;
            }

            if (!university) {
                addMessage.textContent = 'الرجاء اختيار جامعتك';
                addMessage.className = 'message error';
                addMessage.style.display = 'block';
                setTimeout(() => addMessage.style.display = 'none', 3000);
                // إعادة تمكين الزر
                addBtn.disabled = false;
                addBtn.style.opacity = '1';
                addBtn.style.cursor = 'pointer';
                return;
            }

            try {
                await this.db.collection('difficult_subjects').add({
                    name: name,
                    university: university,
                    approved: false,
                    ratingsCount: 0,
                    avgDifficulty: 0,
                    avgHours: 0,
                    avgCooperation: 0,
                    avgBonus: 0,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });

                addMessage.textContent = 'تم إرسال المادة للمراجعة، شكراً لك!';
                addMessage.className = 'message success';
                addMessage.style.display = 'block';
                newSubjectInput.value = '';
                universityInput.value = '';
                setTimeout(() => addMessage.style.display = 'none', 3000);
            } catch (error) {
                console.error('❌ خطأ في إضافة المادة:', error);
                addMessage.textContent = 'حدث خطأ: ' + error.message;
                addMessage.className = 'message error';
                addMessage.style.display = 'block';
            } finally {
                // إعادة تمكين الزر بعد الانتهاء (سواء نجح أو فشل)
                addBtn.disabled = false;
                addBtn.style.opacity = '1';
                addBtn.style.cursor = 'pointer';
            }
        });
    }
}
}

// ===== تهيئة التطبيق =====
let app;
let gpaCalculator;
let subjectPageHandler;
let difficultGuide;

// دالة عامة لملء القوائم المنسدلة (يمكن استدعاؤها من أي صفحة بعد تحميل المواد)
async function populateNavDropdowns() {
    try {
        const db = firebase.firestore();
        const snapshot = await db.collection('subjects').get();
        const subjects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const compulsoryNav = document.getElementById('compulsoryNavMenu');
        const electiveNav = document.getElementById('electiveNavMenu');

        if (compulsoryNav) {
            const compulsorySubjects = subjects.filter(s => s.type === 'university_compulsory');
            compulsoryNav.innerHTML = compulsorySubjects.map(s => `
                <a href="subject.html?id=${s.id}" class="university-subject-item">
                    <div class="subject-icon" style="background: ${s.color || 'var(--primary)'}">
                        <i class="fas ${s.icon || 'fa-book'}"></i>
                    </div>
                    <div class="subject-info">
                        <h4>${s.name}</h4>
                        <p>${s.description || 'مادة إجباري جامعة'}</p>
                    </div>
                </a>
            `).join('');
        }

        if (electiveNav) {
            const electiveSubjects = subjects.filter(s => s.type === 'university_elective');
            electiveNav.innerHTML = electiveSubjects.map(s => `
                <a href="subject.html?id=${s.id}" class="university-subject-item">
                    <div class="subject-icon" style="background: ${s.color || 'var(--primary)'}">
                        <i class="fas ${s.icon || 'fa-book'}"></i>
                    </div>
                    <div class="subject-info">
                        <h4>${s.name}</h4>
                        <p>${s.description || 'مادة حرة'}</p>
                    </div>
                </a>
            `).join('');
        }
    } catch (error) {
        console.error('❌ خطأ في ملء القوائم المنسدلة:', error);
    }
}

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        document.querySelector('.preloader')?.classList.add('hidden');
    }, 1000);

    // تهيئة الثيم أولاً
    initTheme();

    // تفعيل القوائم المنسدلة على الجوال
    initMobileDropdowns();

    // تهيئة Firebase
    initializeFirebase();

    // تهيئة القائمة وزر العودة للأعلى بشكل منفصل
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    if (menuToggle && navMenu) {
        // إزالة المستمعين السابقين لتجنب التكرار
        const newToggle = menuToggle.cloneNode(true);
        menuToggle.parentNode.replaceChild(newToggle, menuToggle);
        
        newToggle.addEventListener('click', () => {
            newToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
        
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                newToggle.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    const backBtn = document.querySelector('.back-to-top');
    if (backBtn) {
        window.addEventListener('scroll', () => {
            backBtn.classList.toggle('visible', window.scrollY > 300);
        });
        backBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // تهيئة التطبيق حسب الصفحة
    setTimeout(async () => {
        if (document.querySelector('.gpa-container')) {
            gpaCalculator = new GPACalculator();
            window.gpaCalculator = gpaCalculator;
            await populateNavDropdowns(); // ملء القوائم المنسدلة
        } else if (document.querySelector('.login-container')) {
            app = new Just4JustApp();
            window.app = app;
        } else if (document.querySelector('.subject-container')) {
            subjectPageHandler = new SubjectPageHandler();
            window.subjectPageHandler = subjectPageHandler;
            await populateNavDropdowns(); // ملء القوائم المنسدلة
        } else if (document.getElementById('subjectsList') && document.querySelector('.guide-container')) {
            // إذا وجدنا عناصر الصفحة الجديدة، نعتبر أننا في دليل المواد الصعبة
            difficultGuide = new DifficultGuide();
            window.difficultGuide = difficultGuide;
            await populateNavDropdowns();
        } else {
            app = new Just4JustApp();
            window.app = app;
        }
    }, 500);
    
});

// تفعيل القائمة المنسدلة على الجوال
document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
    toggle.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            e.preventDefault();
            const menu = this.nextElementSibling;
            menu.classList.toggle('show');
        }
    });
});

// ===== جعل المتغيرات متاحة عالمياً =====
window.firebaseConfig = firebaseConfig;
window.initializeFirebase = initializeFirebase;
window.Just4JustApp = Just4JustApp;
window.GPACalculator = GPACalculator;
window.SubjectPageHandler = SubjectPageHandler;
window.DifficultGuide = DifficultGuide;
window.populateNavDropdowns = populateNavDropdowns;