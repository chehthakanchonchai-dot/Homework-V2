
const CACHE_NAME = "homework-v1";

const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];

// 1. ติดตั้ง Service Worker
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );

    self.skipWaiting();
});

// 2. เปิดใช้งานและลบ Cache เก่าของ Homework
self.addEventListener("activate", event => {
    event.waitUntil(
        Promise.all([
            caches.keys().then(keys => {
                return Promise.all(
                    keys
                        .filter(key =>
                            key.startsWith("homework-") &&
                            key !== CACHE_NAME
                        )
                        .map(key => caches.delete(key))
                );
            }),
            self.clients.claim()
        ])
    );
});

// 3. จัดการคำขอเว็บไซต์
self.addEventListener("fetch", event => {
    const request = event.request;
    const url = new URL(request.url);

    // ไม่จัดการคำขอที่ไม่ใช่ GET
    if (request.method !== "GET") return;

    // ไม่ยุ่งกับเว็บไซต์ภายนอก
    if (url.origin !== self.location.origin) return;

    // 4. หน้าเว็บ: ออนไลน์ก่อน ออฟไลน์ใช้ Cache
    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request).catch(async () => {
                return await caches.match("./index.html")
                    || Response.error();
            })
        );

        return;
    }

    // 5. ไฟล์เว็บไซต์: ใช้ Cache ก่อน
    event.respondWith(
        caches.match(request).then(cached => {
            return cached || fetch(request);
        })
    );
});
