// 나라 단위 비교·나라 카드 환율 변동에 쓰는 요약 자료 (확인된 값만, 판단 문구 없음)
import { countryCards, countryRate, ALARM_KO } from './load.js';
import rateArchive from './archive/rates.json';
import { ENTRY } from './entry.js';
import { GUIDES } from './guides.js';
import { CITIES } from './cities.js';
import { tzDiff, tzDiffText, GROUPS, GROUP_OF } from './countries.js';
import { climateOf, travelScore } from './weather.js';

// 최근 환율 변동 — 한국은행 기록 맨 앞(가장 오래된 날)과 최근 값을 비교한 숫자만
export function rateMove(c) {
  const r = c.cur && rateArchive?.[c.cur];
  const h = r && r.hist;
  if (!r || !r.value || !Array.isArray(h) || h.length < 8 || !h[0]) return null;
  const pct = ((r.value - h[0]) / h[0]) * 100;
  return { pct: Math.round(pct * 10) / 10, n: h.length, date: String(r.date || '') };
}
export const fmtPct = (p) => `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p).toFixed(1)}%`;

const guideCount = (slug) => CITIES.filter((x) => x.country === slug && GUIDES.some((g) => g.city === x.slug)).length;

export const CC_DATA = Object.fromEntries(countryCards.map((c) => {
  const ds = CITIES.filter((x) => x.country === c.slug).map((x) => climateOf(x.slug)?.m).filter(Boolean);
  const m = ds.length
    ? Array.from({ length: 12 }, (_, i) => {
        const pts = ds.map((a) => a[i]).filter(Boolean);
        if (!pts.length) return null;
        return [
          Math.round(pts.reduce((s, d) => s + d.hi, 0) / pts.length),
          Math.round(pts.reduce((s, d) => s + d.lo, 0) / pts.length),
          Math.round((pts.reduce((s, d) => s + travelScore(d), 0) / pts.length) * 10) / 10,
        ];
      })
    : null;
  const best = m ? m.map((d, i) => ({ i: i + 1, s: d ? d[2] : -1 })).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.i).sort((a, b) => a - b) : [];
  const al = c.alarm && c.alarm.max ? c.alarm : null;
  const en = ENTRY[c.slug];
  const rate = countryRate(c);
  const mv = rateMove(c);
  const fl = String(c.flight || '').replace(/\s*\(.*?\)\s*/g, '').trim();
  return [c.slug, {
    s: c.slug,
    ko: c.ko,
    f: c.flag,
    grp: (GROUPS.find(([k]) => k === GROUP_OF[c.slug]) || [])[1] || '',
    cities: c.cities.slice(0, 3).join(' · '),
    fl,
    tz: tzDiffText(tzDiff(c.tz)),
    en: en ? `${en.kind === 'auth' ? '사전 허가 · ' : ''}${en.stay}${en.until ? ` (~${+en.until.slice(5, 7)}/${+en.until.slice(8, 10)}까지 한시)` : ''}` : '',
    al: al ? { lv: al.max, label: ALARM_KO[al.max].label, cls: ALARM_KO[al.max].cls, part: al.levels.every((l) => /일부/.test(l.region)) } : null,
    cur: c.currency || '',
    rate: rate ? rate.line1 : '',
    rd: rate ? rate.date : '',
    mv: mv ? { p: fmtPct(mv.pct), n: mv.n } : null,
    volt: [c.volt, c.plug].filter(Boolean).join(' · '),
    lang: c.lang || '',
    m,
    best,
    gd: guideCount(c.slug),
  }];
}));

// 검색에 걸리도록 미리 만들어 두는 나라 비교 짝 (자주 고민하는 조합만)
export const COUNTRY_PAIRS = [
  ['japan', 'taiwan'], ['japan', 'vietnam'], ['japan', 'thailand'], ['vietnam', 'thailand'],
  ['taiwan', 'hongkong'], ['philippines', 'vietnam'], ['thailand', 'philippines'], ['japan', 'china'],
  ['guam-saipan', 'hawaii'], ['australia', 'new-zealand'], ['france', 'italy'], ['spain', 'italy'],
  ['switzerland', 'france'], ['singapore', 'malaysia'], ['hongkong', 'macau'],
].filter(([a, b]) => CC_DATA[a] && CC_DATA[b]);
