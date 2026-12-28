
const CACHE_NAME = "homework-v1";

const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

// ติดตั้ง Service Worker
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );

  self.skipWaiting();
});

// เปิดใช้งานและล้าง Cache รุ่นเก่า
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      );
    })
  );

  self.clients.claim();
});

// จัดการคำขอไฟล์ภายในเว็บไซต์
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  // ไม่จัดการคำขอจากเว็บไซต์ภายนอก
  if (url.origin !== self.location.origin) return;

  // เปิดหน้าเว็บจากเครือข่ายก่อน
  // หากไม่มีอินเทอร์เน็ตให้ใช้หน้าเว็บที่ Cache ไว้
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        return await caches.match("./index.html");
      })
    );
    return;
  }

  // ไฟล์ภายในเว็บไซต์
  event.respondWith(
    caches.match(request).then(cached => {
      return cached || fetch(request);
    })
  );
});
