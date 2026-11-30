// 여행 데이터 리포트 — 이미 매일 모으는 자료로 계산 (페이지와 CSV 가 같은 값을 씀)
import { popularCities, airportCities, DEP_AIRPORTS, POP_READY, POP_CHECKED } from './popular.js';
import alarms from './archive/alarms.json';
import adjusts from './archive/adjusts.json';
import rates from './archive/rates.json';
import { quakes } from './load.js';
import { FESTIVALS } from './domestic.js';

const kst = new Date(Date.now() + 9 * 3600e3);
export const REPORT_DATE = kst.toISOString().slice(0, 10);
export const REPORT_MONTH = kst.getUTCMonth() + 1;
const ym = REPORT_DATE.slice(0, 7);

export function buildReport() {
  const pop = popularCities(10);
  const aps = DEP_AIRPORTS.map((a) => ({ code: a.code, ko: a.ko, cities: airportCities(a.code).list.length, flights: airportCities(a.code).list.reduce((s, r) => s + r.flights, 0) }));
  const lv = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const a of Object.values(alarms)) if (a.max >= 1 && a.max <= 4) lv[a.max]++;
  const adjMonth = adjusts.filter((a) => String(a.date).startsWith(ym));
  const adjPrev = adjusts.filter((a) => String(a.date).startsWith(prevYm(ym)));
  const mFrom = `${ym.replace('-', '')}01`, mTo = `${ym.replace('-', '')}31`;
  const festMonth = FESTIVALS.filter((f) => f.s <= mTo && f.e >= mFrom).length;
  const now = Date.now();
  const bigQuakes30 = quakes.filter((q) => q.mag >= 5 && now - q.time <= 30 * 864e5).length;
  const fx = ['USD', 'JPY', 'EUR', 'CNY'].filter((c) => rates[c]?.hist?.length > 1).map((c) => {
    const r = rates[c], h = r.hist;
    return { cur: c, unit: r.unit, now: r.value, date: r.date, first: h[0], min: Math.min(...h), max: Math.max(...h), days: h.length, pct: Math.round(((r.value - h[0]) / h[0]) * 1000) / 10 };
  });
  return {
    date: REPORT_DATE, month: REPORT_MONTH,
    popular: pop.list.map((r, i) => ({ rank: i + 1, name: r.ko, flights: r.flights })), popTotal: pop.total, popRange: pop.range, popChecked: POP_CHECKED, popReady: POP_READY,
    aps, alarmCountries: Object.keys(alarms).length, alarmLv: lv, adjMonth: adjMonth.length, adjPrev: adjPrev.length,
    festMonth, festTotal: FESTIVALS.length, bigQuakes30, fx,
  };
}
function prevYm(s) { const [y, m] = s.split('-').map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`; }
