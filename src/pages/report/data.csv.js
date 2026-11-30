// 여행 데이터 리포트 CSV (페이지와 같은 값)
import { buildReport } from '../../data/report.js';
export function GET() {
  const r = buildReport();
  const rows = [['항목', '구분', '값', '단위', '기준일']];
  for (const p of r.popular) rows.push(['이번 주 직항 편수', `${p.rank}위 ${p.name}`, p.flights, '편', r.date]);
  for (const a of r.aps) { rows.push(['공항별 직항 도시 수', a.ko, a.cities, '곳', r.date]); rows.push(['공항별 이번 주 편수', a.ko, a.flights, '편', r.date]); }
  rows.push(['외교부 경보 발령 국가', '전체', r.alarmCountries, '개국', r.date]);
  for (const k of [1, 2, 3, 4]) rows.push(['외교부 경보 단계별 국가', `${k}단계`, r.alarmLv[k], '개국', r.date]);
  rows.push(['외교부 경보 조정 발표', '이번 달', r.adjMonth, '건', r.date], ['외교부 경보 조정 발표', '지난달', r.adjPrev, '건', r.date]);
  rows.push(['국내 축제', `${r.month}월 진행`, r.festMonth, '개', r.date]);
  for (const x of r.fx) rows.push(['환율', `${x.cur}${x.unit > 1 ? ' ' + x.unit : ''} 현재`, x.now, '원', r.date], ['환율', `${x.cur} 기간 대비`, x.pct, '%', r.date]);
  rows.push(['규모 5 이상 지진', '최근 30일', r.bigQuakes30, '건', r.date]);
  const csv = '﻿' + rows.map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
