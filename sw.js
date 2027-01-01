// 삼성 인터넷은 서비스 워커가 있어야 홈 화면에 앱으로 설치해 준다(없으면 주소창이 그대로 나오는 바로가기가 된다).
// 파일을 저장해 두지 않으므로 새 버전은 늘 바로 보인다. 인터넷이 끊겼을 때만 안내 화면을 대신 보여 준다
addEventListener('install', () => skipWaiting()); addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => new Response('<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>아준이네 마을</title><body onclick="location.reload()" style="margin:0;height:100vh;display:grid;place-items:center;background:#8fd6f5;color:#2f3550;font:28px sans-serif;text-align:center"><p>인터넷이 끊겼어요.<br>연결한 다음 화면을 눌러 주세요.</p>', { headers: { 'Content-Type': 'text/html;charset=utf-8' } }))) });
