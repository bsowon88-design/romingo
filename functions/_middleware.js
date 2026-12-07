// 12/7 운영 일시 중단 — 모든 주소에 점검 화면(503)을 보여 줍니다.
// 다시 열 때: 이 파일(functions/_middleware.js)을 지우고 올리면 됩니다.
const HTML = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>트립베리 · 점검 중</title>
<style>
  html,body{margin:0;height:100%;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;background:#F3F9FD;color:#173B56}
  main{min-height:100%;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}
  .box{max-width:440px;text-align:center;background:#fff;border:1px solid #d3e2ec;border-radius:18px;padding:44px 32px;box-shadow:0 10px 30px rgba(23,59,86,.08)}
  h1{margin:0 0 12px;font-size:26px} p{margin:0;font-size:16px;line-height:1.7;color:#4a5c6a}
  .tag{display:inline-block;margin-bottom:18px;padding:6px 14px;border-radius:999px;background:#FDEDE4;color:#C85E30;font-weight:700;font-size:14px}
</style></head>
<body><main><div class="box">
  <span class="tag">점검 중</span>
  <h1>트립베리 서비스 점검 중</h1>
  <p>더 나은 서비스를 위해 사이트 운영을 잠시 멈췄습니다.<br>이용에 불편을 드려 죄송합니다.</p>
</div></main></body></html>`;

export async function onRequest() {
  return new Response(HTML, {
    status: 503,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'retry-after': '86400',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
    },
  });
}
