// ===== service-worker.js =====
// اسم الذاكرة المؤقتة - غيّر الرقم مع كل تحديث للموقع
const CACHE_NAME = 'just4just-cache-1030302';

// الملفات التي سيتم تخزينها مؤقتاً عند التثبيت
const urlsToCache = [
    '/',
    '/index.html',
    '/gpa.html',
    '/admin.html',
    '/subject.html',
    '/style.css',
    '/app.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css',
    'https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js',
    'https://www.gstatic.com/firebasejs/8.10.0/firebase-auth.js',
    'https://www.gstatic.com/firebasejs/8.10.0/firebase-firestore.js'
];

// مرحلة التثبيت: تخزين الملفات وتفعيل الـ worker الجديد فوراً
self.addEventListener('install', event => {
    console.log('✅ Service Worker يتم تثبيته...');
    self.skipWaiting(); // يجبر الـ worker الجديد على أن يصبح نشطاً دون انتظار
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('✅ تم فتح الذاكرة المؤقتة وتخزين الملفات');
                return cache.addAll(urlsToCache);
            })
            .catch(error => {
                console.error('❌ فشل تخزين بعض الملفات:', error);
            })
    );
});

// مرحلة التفعيل: حذف الكاش القديم والسيطرة على جميع الصفحات
self.addEventListener('activate', event => {
    console.log('✅ Service Worker تم تفعيله');
    event.waitUntil(
        Promise.all([
            // حذف جميع الكاش القديم الذي لا يطابق الاسم الحالي
            caches.keys().then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('🗑️ حذف الذاكرة المؤقتة القديمة:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            }),
            // السيطرة على جميع الصفحات المفتوحة (حتى تلك التي فتحت قبل التفعيل)
            self.clients.claim()
        ])
    );
});

// استراتيجية الجلب: من الكاش أولاً ثم من الشبكة
self.addEventListener('fetch', event => {
    // استثناء طلبات Firebase و Google APIs لأنها تحتاج إلى اتصال مباشر
    if (event.request.url.includes('firebase') || 
        event.request.url.includes('googleapis') ||
        event.request.url.includes('gstatic')) {
        return; // لا نتعامل معها، نتركها للمتصفح
    }

    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // إذا وجدنا الملف في الكاش، نعيده
                if (response) {
                    return response;
                }

                // إذا لم نجده، نطلبه من الشبكة
                return fetch(event.request).then(networkResponse => {
                    // نتأكد أن الرد صالح
                    if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                        return networkResponse;
                    }

                    // نخزن نسخة من الرد في الكاش للاستخدام المستقبلي
                    const responseToCache = networkResponse.clone();
                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(event.request, responseToCache);
                        });

                    return networkResponse;
                }).catch(() => {
                    // إذا فشل الاتصال، نحاول إرجاع صفحة الخطأ (اختياري)
                    // if (event.request.mode === 'navigate') {
                    //     return caches.match('/offline.html');
                    // }
                });
            })
    );
});

// الاستماع لرسائل من الصفحة (مثل طلب تخطي الانتظار)
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        console.log('📩 تم استلام أمر SKIP_WAITING، سيتم تفعيل التحديث فوراً');
        self.skipWaiting();
    }
});

// إشعارات push (اختياري - يمكنك إزالتها إن لم تكن مستخدمة)
self.addEventListener('push', event => {
    const data = event.data ? event.data.json() : {};
    const options = {
        body: data.body || 'إشعار جديد من just4just-JO',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
        vibrate: [200, 100, 200],
        data: {
            url: data.url || '/'
        },
        actions: [
            { action: 'open', title: 'فتح' },
            { action: 'close', title: 'إغلاق' }
        ]
    };
    event.waitUntil(
        self.registration.showNotification(data.title || 'just4just-JO', options)
    );
});

// النقر على الإشعارات
self.addEventListener('notificationclick', event => {
    event.notification.close();
    if (event.action === 'open') {
        event.waitUntil(
            clients.openWindow(event.notification.data.url)
        );
    }
});

// مزامنة الخلفية (اختياري)
self.addEventListener('sync', event => {
    if (event.tag === 'sync-data') {
        event.waitUntil(syncData());
    }
});

async function syncData() {
    console.log('🔄 مزامنة البيانات في الخلفية...');
    // هنا يمكن إضافة كود المزامنة
}