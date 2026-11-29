// 나라별 페이지 '지도로 보기' — 사이트를 만들 때 SVG 로 그림 (바깥 지도 서비스 안 씀)
// 나라 모양: Natural Earth (퍼블릭 도메인) / world-atlas. 점은 나라마다 대표 도시 위치.
import { geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import world110 from 'world-atlas/countries-110m.json';
import world50 from 'world-atlas/countries-50m.json';
import countries from 'i18n-iso-countries';
import { COUNTRIES } from './countries.js';
import { CITIES } from './cities.js';

const HAVE = new Set(COUNTRIES.flatMap((c) => (c.iso2 || []).map((x) => x.toUpperCase())));

function build(view) {
  const asia = view === 'asia';
  const W = 1000;
  const H = asia ? 600 : 520;
  const topo = asia ? world50 : world110;
  const geo = feature(topo, topo.objects.countries);
  const proj = asia
    ? geoMercator().clipExtent([[0, 0], [W, H]]).fitExtent([[0, 0], [W, H]], { type: 'MultiPoint', coordinates: [[68, 47], [158, -10]] })
    : geoNaturalEarth1().fitExtent([[4, 4], [W - 4, H - 4]], { type: 'Sphere' });
  const path = geoPath(proj).digits(0);

  const lands = geo.features
    .filter((f) => f.id !== '010') // 남극
    .map((f) => {
      const a2 = countries.numericToAlpha2(String(f.id).padStart(3, '0'));
      return { d: path(f), on: !!a2 && HAVE.has(a2) };
    })
    .filter((x) => x.d);

  // 나라마다 대표 도시(목록 첫 도시) 위치에 점 하나
  const pts = COUNTRIES.map((c) => {
    const city = CITIES.find((x) => x.country === c.slug);
    const p = city && proj([city.lon, city.lat]);
    return p && p[0] >= 8 && p[0] <= W - 8 && p[1] >= 8 && p[1] <= H - 8 ? { slug: c.slug, ko: c.ko, x: p[0], y: p[1] } : null;
  }).filter(Boolean);

  // 가까이 붙은 점(홍콩·마카오 등)은 서로 조금씩 밀어서 눌러 보기 쉽게
  const MIN = 15;
  for (let k = 0; k < 40; k++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[j].x - pts[i].x, dy = pts[j].y - pts[i].y;
        const d = Math.hypot(dx, dy) || 0.01;
        if (d < MIN) {
          const m = (MIN - d) / 2, ux = dx / d || 1, uy = dy / d;
          pts[i].x -= ux * m; pts[i].y -= uy * m; pts[j].x += ux * m; pts[j].y += uy * m;
        }
      }
    }
  }
  return { W, H, lands, pts: pts.map((p) => ({ ...p, x: Math.round(p.x), y: Math.round(p.y) })) };
}

export const CMAP_ASIA = build('asia');
export const CMAP_WORLD = build('world');
