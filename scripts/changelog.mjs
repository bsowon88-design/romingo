// 하루 한 줄 변경 이력 — 환율·여행경보 단계·공항별 운항 현황을 날짜별로 쌓음
// 쓰는 법: node scripts/changelog.mjs <기록 파일 경로>   (예: datalog/log.ndjson)
// 사이트 폴더(src/data/archive)는 건드리지 않고, 별도 브랜치(data-log)의 파일에만 기록한다.
import fs from 'node:fs';
import path from 'node:path';

const out = process.argv[2] || 'datalog/log.ndjson';
const rd = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

const rates = rd('src/data/archive/rates.json') || {};
const alarms = rd('src/data/archive/alarms.json') || {};
const flights = rd('live/flights.json') || {};

const snap = {
  d: flights.date || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), // 한국 날짜
  rates: Object.fromEntries(Object.entries(rates).filter(([, v]) => v && v.value != null).map(([k, v]) => [k, v.value])),
  alarm: Object.fromEntries(Object.entries(alarms).filter(([, v]) => v && v.max > 0).map(([k, v]) => [k, v.max])),
  flights: flights.c || {}, // 도시: [편수, 결항, 지연] — 그날 마지막 수집값
};

const lines = fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
const today = lines.findIndex((l) => l.d === snap.d);
const prev = [...lines].reverse().find((l) => l.d < snap.d) || null;

// 전날과 달라진 것
const chg = { rates: {}, alarm: {} };
if (prev) {
  for (const [k, v] of Object.entries(snap.rates)) if (prev.rates?.[k] != null && prev.rates[k] !== v) chg.rates[k] = [prev.rates[k], v];
  for (const k of new Set([...Object.keys(snap.alarm), ...Object.keys(prev.alarm || {})])) {
    const a = prev.alarm?.[k] || 0, b = snap.alarm[k] || 0;
    if (a !== b) chg.alarm[k] = [a, b];
  }
}
snap.chg = chg;

if (today >= 0) lines[today] = snap; else lines.push(snap);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
console.log(`변경 이력: ${snap.d} · 환율 변동 ${Object.keys(chg.rates).length} · 경보 변동 ${Object.keys(chg.alarm).length} · 총 ${lines.length}일`);
