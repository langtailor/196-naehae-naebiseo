// Keep lesson and API data out of storage. Only handle failed page navigations.
self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.mode !== "navigate" || request.method !== "GET" || !["/persona", "/persona/saju"].includes(new URL(request.url).pathname)) return;

  event.respondWith(fetch(request).catch(() => new Response(
    `<!doctype html><html lang="ko"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Persona · 연결 확인</title>
    <style>body{font:1rem/1.6 system-ui;margin:12vh 8%;color-scheme:light dark}a{color:inherit}</style>
    <h1>Persona</h1><p>인터넷 연결을 확인한 뒤 다시 열어 주세요.</p>
    <a href="/persona">다시 시도</a></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } }
  )));
});
