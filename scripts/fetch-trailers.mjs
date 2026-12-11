import fs from 'node:fs/promises';
import path from 'node:path';

const TARGETS = [
  { id: 'onepiece', malId: 50410 }, // One Piece Film: Red PV
  { id: 'naruto', malId: 1735 },
  { id: 'jjk', malId: 40748 },
  { id: 'frieren', malId: 52991 },
  { id: 'bocchi', malId: 47917 },
  { id: 'demonslayer', malId: 38000 },
  { id: 'aot', malId: 16498 },
  { id: 'eva', malId: 30 },
  { id: 'chainsaw', malId: 44511 },
  { id: 'haikyuu', malId: 20583 },
  { id: 'spyxfamily', malId: 50265 },
  { id: 'gintama', malId: 39486 }, // Gintama: The Final PV
];

const QUERY = `
query ($malId: Int) {
  Media(idMal: $malId, type: ANIME) {
    idMal
    trailer { id site }
  }
}
`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const out = {};
  for (const t of TARGETS) {
    try {
      const res = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ query: QUERY, variables: { malId: t.malId } }),
      });
      const json = await res.json();
      const tr = json?.data?.Media?.trailer;
      out[t.id] = tr?.site === 'youtube' && tr?.id ? tr.id : null;
      console.log(`${t.id} (MAL ${t.malId}) -> ${out[t.id]}`);
    } catch (err) {
      out[t.id] = null;
      console.warn(`${t.id} error: ${err.message}`);
    }
    await sleep(250);
  }

  const outPath = path.resolve('scripts/trailer-manifest.json');
  await fs.writeFile(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('Saved', outPath);
}

main();
