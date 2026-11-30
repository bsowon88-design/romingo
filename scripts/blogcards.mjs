// 블로그 글용 카드 4장 만들기 — npx vite-node scripts/blogcards.mjs <도시 slug> [월] [출력 폴더]
import fs from 'node:fs';
import path from 'node:path';
import { blogCards } from '../src/pins/blogcards.js';

const [slug, a, b] = process.argv.slice(2);
const month = /^\d+$/.test(a || '') ? Number(a) : 0;
const out = path.resolve(/^\d+$/.test(a || '') ? b || 'blogcards' : a || 'blogcards');
const ymd = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
fs.mkdirSync(out, { recursive: true });
for (const c of blogCards(slug, month, ymd)) {
  const f = path.join(out, `${slug}-${c.name}.png`);
  fs.writeFileSync(f, c.png);
  console.log(f);
}
