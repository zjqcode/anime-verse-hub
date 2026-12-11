import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve('public/audio');
const MANIFEST_PATH = path.resolve('scripts/audio-manifest.json');

async function searchItunes(country) {
  const url = `https://itunes.apple.com/search?term=imase+NIGHT+DANCER&entity=song&country=${country}&limit=10`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 DimensionGallery/2.0' },
  });
  if (!res.ok) throw new Error(`iTunes ${country} HTTP ${res.status}`);
  const json = await res.json();
  const list = Array.isArray(json?.results) ? json.results : [];
  return (
    list.find(
      (r) =>
        r.previewUrl &&
        String(r.artistName || '').toLowerCase().includes('imase') &&
        String(r.trackName || '').toLowerCase().includes('night dancer')
    ) || list.find((r) => r.previewUrl)
  );
}

async function downloadBinary(url, outPath, minBytes) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 DimensionGallery/2.0' },
  });
  if (!res.ok) throw new Error(`Download HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < minBytes) {
    throw new Error(`Downloaded file too small (${buf.length} bytes) for ${url}`);
  }
  await fs.writeFile(outPath, buf);
  return buf.length;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  let match = null;
  for (const country of ['JP', 'US']) {
    try {
      match = await searchItunes(country);
      if (match) break;
    } catch (err) {
      console.warn(`iTunes ${country} failed: ${err.message}`);
    }
  }

  const manifest = {
    hasAudio: false,
    hasCover: false,
    trackName: 'NIGHT DANCER',
    artistName: 'imase',
    durationMs: 0,
    audioBytes: 0,
    coverBytes: 0,
  };

  if (match) {
    manifest.trackName = match.trackName || 'NIGHT DANCER';
    manifest.artistName = match.artistName || 'imase';
    manifest.durationMs = match.trackTimeMillis || 0;

    try {
      const audioBytes = await downloadBinary(
        match.previewUrl,
        path.join(OUT_DIR, 'night-dancer.m4a'),
        50000
      );
      manifest.hasAudio = true;
      manifest.audioBytes = audioBytes;
      console.log(`Downloaded NIGHT DANCER audio (${audioBytes} bytes)`);
    } catch (err) {
      console.warn(`Audio download failed: ${err.message}`);
    }

    const artUrl = (match.artworkUrl100 || '').replace('100x100bb', '600x600bb');
    if (artUrl) {
      try {
        const coverBytes = await downloadBinary(
          artUrl,
          path.join(OUT_DIR, 'night-dancer-cover.jpg'),
          5000
        );
        manifest.hasCover = true;
        manifest.coverBytes = coverBytes;
        console.log(`Downloaded NIGHT DANCER cover (${coverBytes} bytes)`);
      } catch (err) {
        console.warn(`Cover download failed: ${err.message}`);
      }
    }
  } else {
    console.warn('No iTunes match found; will rely on 117 BPM fallback + YouTube MV + local import');
  }

  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
  console.log('Saved audio manifest:', manifest);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
