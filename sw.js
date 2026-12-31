const CACHE_NAME = "quran-mubeen-quranbeta-v3";

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    await Promise.all(APP_SHELL.map(async (path) => {
      try {
        const response = await fetch(path, {
          cache: "reload"
        });

        if (response.ok) {
          await cache.put(path, response);
        } else {
          console.warn(
            "PWA shell asset unavailable:",
            path,
            response.status
          );
        }
      } catch (error) {
        console.warn("PWA shell cache failed:", path, error);
      }
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter((key) =>
          key.startsWith("quran-mubeen-quranbeta-") &&
          key !== CACHE_NAME
        )
        .map((key) => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  const appPath = new URL(
    "./",
    self.registration.scope
  ).pathname;

  // التعامل مع ملفات مشروع القرآن المبين فقط
  if (
    requestUrl.origin !== self.location.origin ||
    !requestUrl.pathname.startsWith(appPath)
  ) {
    return;
  }

  // تحميل صفحات الموقع
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);

        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);

          await cache.put(
            "./index.html",
            response.clone()
          ).catch(() => {});
        }

        return response;

      } catch (error) {
        return (
          await caches.match("./index.html") ||
          await caches.match("./") ||
          new Response(
            "لا يتوفر اتصال بالإنترنت. افتح التطبيق بعد الاتصال مرة واحدة.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain; charset=utf-8"
              }
            }
          )
        );
      }
    })());

    return;
  }

  // تخزين الموارد المحلية
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);

    if (cached) return cached;

    try {
      const response = await fetch(request);

      if (response && response.ok) {
        await cache.put(
          request,
          response.clone()
        ).catch(() => {});
      }

      return response;

    } catch (error) {
      return cached || Response.error();
    }
  })());
});
