import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve('public/images/anime');
const MANIFEST_PATH = path.resolve('scripts/downloaded-assets.json');

const TARGETS = [
  { key: 'onepiece', title: '海贼王', malId: 21, charMatch: ['Luffy'], char2Match: ['Zoro'] },
  { key: 'naruto', title: '火影忍者', malId: 1735, charMatch: ['Naruto'], char2Match: ['Sasuke', 'Kakashi'] },
  { key: 'jjk', title: '咒术回战', malId: 40748, charMatch: ['Gojo', 'Satoru'], char2Match: ['Sukuna', 'Itadori'] },
  { key: 'frieren', title: '葬送的芙莉莲', malId: 52991, charMatch: ['Frieren'], char2Match: ['Fern', 'Himmel'] },
  { key: 'bocchi', title: '孤独摇滚！', malId: 47917, charMatch: ['Hitori', 'Gotou'], char2Match: ['Ryou', 'Ikuyo', 'Nijika'] },
  { key: 'demonslayer', title: '鬼灭之刃', malId: 38000, charMatch: ['Tanjirou', 'Tanjiro'], char2Match: ['Nezuko', 'Zenitsu'] },
  { key: 'aot', title: '进击的巨人', malId: 16498, charMatch: ['Levi'], char2Match: ['Mikasa', 'Eren'] },
  { key: 'eva', title: '新世纪福音战士', malId: 30, charMatch: ['Asuka'], char2Match: ['Rei'] },
  { key: 'chainsaw', title: '链锯人', malId: 44511, charMatch: ['Denji'], char2Match: ['Power', 'Makima'] },
  { key: 'haikyuu', title: '排球少年!!', malId: 20583, charMatch: ['Hinata'], char2Match: ['Kageyama'] },
  { key: 'spyxfamily', title: '间谍过家家', malId: 50265, charMatch: ['Anya'], char2Match: ['Yor', 'Loid'] },
  { key: 'gintama', title: '银魂', malId: 918, charMatch: ['Gintoki'], char2Match: ['Kagura', 'Hijikata'] },
];

const ANILIST_QUERY = `
query ($malId: Int) {
  Media(idMal: $malId, type: ANIME) {
    id
    idMal
    title { romaji native english }
    bannerImage
    coverImage { extraLarge large color }
    characters(sort: [FAVOURITES_DESC], perPage: 10) {
      nodes {
        name { full native }
        image { large }
      }
    }
  }
}
`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function isValidImageBuffer(buf) {
  if (!buf || buf.length < 5000) return false;
  const b0 = buf[0], b1 = buf[1], b2 = buf[2], b3 = buf[3];
  if (b0 === 0xff && b1 === 0xd8 && b2 === 0xff) return true;
  if (b0 === 0x89 && b1 === 0x50 && b2 === 0x4e && b3 === 0x47) return true;
  if (b0 === 0x52 && b1 === 0x49 && b2 === 0x46 && b3 === 0x46 && buf.slice(8, 12).toString('ascii') === 'WEBP') {
    return true;
  }
  return false;
}

async function fileExistsValid(filename) {
  try {
    const filePath = path.join(OUT_DIR, filename);
    const buf = await fs.readFile(filePath);
    if (isValidImageBuffer(buf)) {
      return { path: `/images/anime/${filename}`, bytes: buf.length };
    }
  } catch {
    // not present
  }
  return null;
}

async function downloadImage(url, filename) {
  const existing = await fileExistsValid(filename);
  if (existing) return existing;
  if (!url) return null;
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) DimensionGallery/2.0',
        Accept: 'image/webp,image/jpeg,image/png,*/*',
      },
    });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (!isValidImageBuffer(buf)) return null;
    await fs.writeFile(path.join(OUT_DIR, filename), buf);
    return { path: `/images/anime/${filename}`, bytes: buf.length };
  } catch {
    return null;
  }
}

async function fetchAniList(malId) {
  try {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query: ANILIST_QUERY, variables: { malId } }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data?.Media ?? null;
  } catch {
    return null;
  }
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const manifest = {};

  for (const target of TARGETS) {
    console.log(`Processing [${target.title}] (MAL ${target.malId})...`);
    const entry = {
      key: target.key,
      title: target.title,
      malId: target.malId,
      banner: null,
      poster: null,
      character: null,
      characterName: null,
      character2: null,
      character2Name: null,
      coverColor: null,
    };

    const media = await fetchAniList(target.malId);
    if (media) {
      entry.coverColor = media.coverImage?.color || null;
      if (media.bannerImage) {
        entry.banner = await downloadImage(media.bannerImage, `banner-${target.key}.jpg`);
      }
      const coverUrl = media.coverImage?.extraLarge || media.coverImage?.large;
      if (coverUrl) {
        entry.poster = await downloadImage(coverUrl, `poster-${target.key}.jpg`);
      }

      const nodes = media.characters?.nodes || [];
      const char1 =
        nodes.find((n) =>
          target.charMatch.some((sub) => (n.name?.full || '').toLowerCase().includes(sub.toLowerCase()))
        ) || nodes[0];

      if (char1?.image?.large) {
        entry.character = await downloadImage(char1.image.large, `char-${target.key}.jpg`);
        entry.characterName = char1.name?.full || null;
      }

      const char2 =
        nodes.find(
          (n) =>
            n !== char1 &&
            target.char2Match.some((sub) => (n.name?.full || '').toLowerCase().includes(sub.toLowerCase()))
        ) || nodes.find((n) => n !== char1);

      if (char2?.image?.large) {
        entry.character2 = await downloadImage(char2.image.large, `char2-${target.key}.jpg`);
        entry.character2Name = char2.name?.full || null;
      }
    }

    manifest[target.key] = entry;
    console.log(
      `  -> banner=${!!entry.banner}, poster=${!!entry.poster}, char1=${!!entry.character}, char2=${!!entry.character2}`
    );
    await sleep(300);
  }

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Saved updated manifest to ${MANIFEST_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
