// 블로그 글용 정보 카드 4장(1000×1000): 대표 썸네일 + 날씨 + 안전 + 입국·환율
// 사용: npx vite-node scripts/blogcards.mjs <도시 slug> <월(1~12, 생략하면 이번 달)> <출력 폴더>
import { CITIES } from '../data/cities.js';
import { bySlug } from '../data/countries.js';
import { climateOf, HAS_CLIMATE, rainInfo, bestMonths } from '../data/weather.js';
import { cityLevels } from '../data/near.js';
import { countryAlarm, rateList, ALARM_KO } from '../data/load.js';
import { entryOf, KIND_KO } from '../data/entry.js';
import { flightMin } from '../data/tripdata.js';
import { C, T, wrap, clip, textW, flagImg, toPng, fmtMin } from './pins.js';

const S = 1000;
const frame = (inner, badge, foot) => `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
<rect width="${S}" height="${S}" fill="${C.bg}"/>
<circle cx="900" cy="60" r="260" fill="${C.soft}"/><circle cx="40" cy="900" r="220" fill="#FBE6DB"/>
<rect x="60" y="56" width="${textW(badge, 30) + 56}" height="58" rx="29" fill="${C.sea}"/>
${T(88, 96, badge, 30, { w: 700, fill: '#fff' })}
${inner}
<rect x="0" y="${S - 120}" width="${S}" height="120" fill="${C.sea}"/>
${T(S / 2, S - 66, foot, 32, { w: 700, fill: '#fff', anchor: 'middle' })}
${T(S / 2, S - 26, 'tripberry.kr', 28, { w: 900, fill: '#FFE3D4', anchor: 'middle' })}
</svg>`;
const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="#fff" stroke="${C.line}" stroke-width="3"/>`;
const row = (y, k, v) => T(100, y, k, 28, { w: 700, fill: C.sub }) + T(100, y + 50, clip(v, 42, 800), 42, { w: 900 });

export function blogCards(slug, month, ymd) {
  const c = CITIES.find((x) => x.slug === slug);
  if (!c) throw new Error(`도시를 찾을 수 없어요: ${slug}`);
  const co = bySlug[c.country];
  const m = month || new Date(Date.now() + 9 * 3600e3).getUTCMonth() + 1;
  const date = ymd.replace(/-/g, '.');
  const out = [];

  // 1) 대표 썸네일
  let s = flagImg(c.country, 70, 200, 150) + T(250, 245, co?.ko || '', 38, { w: 700, fill: C.sub });
  s += T(250, 345, c.ko, textW(c.ko, 110) > 680 ? 84 : 110, { w: 900 });
  s += T(70, 500, `${c.ko} ${m}월 여행`, 72, { w: 900, fill: C.sea });
  s += T(70, 590, '날씨 · 안전 · 입국 · 환율', 48, { w: 700 });
  s += T(70, 660, `서울에서 ${fmtMin(flightMin(c))}`, 38, { w: 500, fill: C.sub });
  s += T(70, 800, `${date} 기준`, 36, { w: 700, fill: C.sub });
  out.push({ name: '1-thumb', svg: frame(s, '트립베리 여행정보', '공식 자료와 직접 모은 데이터로 정리') });

  // 2) 날씨
  if (HAS_CLIMATE(slug)) {
    const d = climateOf(slug).m[m - 1];
    const best = bestMonths(slug, 3);
    let w = T(70, 200, `${c.ko} ${m}월 날씨`, 64, { w: 900 }) + box(60, 240, 880, 360);
    w += row(310, '낮 · 밤 평균 기온', `${Math.round(d.hi)}° / ${Math.round(d.lo)}°`);
    w += row(410, '비 · 눈', rainInfo(d).label);
    if (best.length) w += row(510, '여행하기 좋은 달', `${best.join('·')}월`);
    w += T(70, 660, '10년 평균 기후 자료 기준(NASA POWER)이에요.', 30, { w: 500, fill: C.sub });
    w += T(70, 710, `실제 날씨는 출발 전 예보로 다시 확인하세요.`, 30, { w: 500, fill: C.sub });
    out.push({ name: '2-weather', svg: frame(w, '트립베리 월별 날씨', `${date} 기준`) });
  }

  // 3) 안전
  const lv = cityLevels[slug] || 'calm';
  const dis = { calm: '없음', watch: '주의', alert: '경보' }[lv];
  const al = co ? countryAlarm(co) : null;
  const alt = al && al.max > 0 ? ALARM_KO[al.max]?.label || `${al.max}단계` : '없음';
  let f = T(70, 200, `${c.ko} 안전 상태`, 64, { w: 900 }) + box(60, 240, 880, 260);
  f += row(310, '자연재난 (지진·태풍 등)', dis);
  f += row(410, '외교부 여행경보', alt);
  f += T(70, 560, '지진은 최근 30일, 재난은 최근 7일 기준으로 자동 확인한 결과예요.', 28, { w: 500, fill: C.sub });
  f += T(70, 606, '출발 전 외교부 해외안전여행(0404.go.kr)에서 한 번 더 확인하세요.', 28, { w: 500, fill: C.sub });
  out.push({ name: '3-safety', svg: frame(f, '트립베리 안전 정보', `${date} 기준`) });

  // 4) 입국·환율
  const e = co ? entryOf(co.slug) : null;
  const r = co ? rateList.find((x) => x.cur === co.cur) : null;
  let g = T(70, 200, `${c.ko} 입국 · 환율`, 64, { w: 900 }) + box(60, 240, 880, 360);
  let y = 310;
  if (e) { g += row(y, '입국', e.stay && /무비자/.test(e.stay) ? e.stay : `${KIND_KO[e.kind]?.label || ''}${e.stay ? ` · ${e.stay}` : ''}`); y += 100; }
  if (r) { g += row(y, `환율 (${r.date ? String(r.date).slice(0, 4) + '.' + String(r.date).slice(4, 6) + '.' + String(r.date).slice(6) : ''})`, r.line?.line1 || ''); y += 100; }
  g += T(70, 660, '입국 조건은 바뀔 수 있어 공식 사이트 확인이 필요해요.', 28, { w: 500, fill: C.sub });
  out.push({ name: '4-entry-rate', svg: frame(g, '트립베리 입국·환율', `${date} 기준`) });

  return out.map((o) => ({ name: o.name, png: toPng(o.svg) }));
}
