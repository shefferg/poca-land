// POCA·LAND upload worker (Cloudflare Workers).
// Receives a card photo from the site and opens a Pull Request on GitHub that adds it to src/cards.
// Nothing goes live until the site owner merges the Pull Request.
// Secrets: GITHUB_TOKEN (fine-grained token, only for this repo: Contents + Pull requests = Read and write)
//          ADMIN_PASSWORD (the password for admin mode on the site, where uploads are approved or rejected).
import { DurableObject } from 'cloudflare:workers';

// Song ratings: one small SQLite database (a Durable Object) holding every vote
export class Ratings extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS votes (song TEXT NOT NULL, voter TEXT NOT NULL, stars INTEGER NOT NULL, at INTEGER, PRIMARY KEY (song, voter))');
  }
  rate(song, voter, stars) {
    this.ctx.storage.sql.exec('INSERT INTO votes (song, voter, stars, at) VALUES (?, ?, ?, ?) ON CONFLICT (song, voter) DO UPDATE SET stars = excluded.stars, at = excluded.at', song, voter, stars, Date.now());
    return this.all();
  }
  all() {
    const outp = {};
    for (const r of this.ctx.storage.sql.exec('SELECT song, AVG(stars) AS a, COUNT(*) AS n FROM votes GROUP BY song')) outp[r.song] = { avg: Math.round(r.a * 10) / 10, n: r.n };
    return outp;
  }
}

const REPO = 'shefferg/poca-land';
const BRANCH = 'main';
const ORIGINS = ['https://shefferg.github.io', 'http://localhost:4173', 'http://localhost:5173'];
const SLOTS = [0, 1, 2, 3, 4, 5, 6];
const RARITY_SLOTS = { 0: [0, 1, 2], 1: [3, 4], 2: [5], 3: [6] }; // רגיל, נדיר, נדיר מאוד, אגדי (must match VERSIONS in src/data.js) // card versions a photo can fill (7 is the video-only aegyo card)
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const AUDIO = ['mp3', 'm4a', 'webm', 'ogg', 'wav'];
const audioOk = (ext, h) => ({ mp3: /^ID3/.test(h) || (h.charCodeAt(0) === 0xff && (h.charCodeAt(1) & 0xe0) === 0xe0), m4a: h.slice(4, 8) === 'ftyp', webm: h.charCodeAt(0) === 0x1a && h.charCodeAt(1) === 0x45, ogg: h.startsWith('OggS'), wav: h.startsWith('RIFF') })[ext];
const imageOk = (ext, h) => ({ jpg: h.charCodeAt(0) === 0xff && h.charCodeAt(1) === 0xd8, png: h.charCodeAt(0) === 0x89 && h.slice(1, 4) === 'PNG' })[ext];

const safeEqual = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const looksLikeImage = (b) => (b[0] === 0xff && b[1] === 0xd8) || (b[0] === 0x89 && b[1] === 0x50) || (b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50);

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Password' };
    const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (!env.GITHUB_TOKEN) return out({ error: 'no-token' }, 500);
    const gh = (path, opt = {}) => fetch(`https://api.github.com/repos/${REPO}${path}`, {
      ...opt, headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, 'User-Agent': 'poca-land-upload', Accept: 'application/vnd.github+json', ...(opt.body ? { 'Content-Type': 'application/json' } : {}) }
    });
    const action = new URL(req.url).searchParams.get('action');
    const ratings = () => env.RATINGS.get(env.RATINGS.idFromName('main'));
    try {
      // ---- public: song ratings ----
      if (action === 'ratings') return out({ ok: true, ratings: await ratings().all() });
      if (action === 'rate') {
        const { song, voter, stars } = await req.json();
        if (!/^song-\d{10,16}$/.test(String(song)) || !/^[a-z0-9]{8,40}$/.test(String(voter)) || ![1, 2, 3, 4, 5].includes(stars)) return out({ error: 'bad-vote' }, 400);
        return out({ ok: true, ratings: await ratings().rate(song, voter, stars) });
      }
      // ---- public: send a song (audio + cover) for approval ----
      if (action === 'song') {
        const j = await req.json();
        if (j.website) return out({ ok: true });
        const clean = (v, n) => String(v || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
        const title = clean(j.title, 40), artist = clean(j.artist, 30), by = clean(j.by, 30);
        if (!title) return out({ error: 'no-title' }, 400);
        const ext = String(j.audio?.ext || ''), data = String(j.audio?.b64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
        if (!AUDIO.includes(ext) || !data) return out({ error: 'bad-audio' }, 400);
        if (data.length > 14_000_000) return out({ error: 'too-big' }, 400);
        if (!audioOk(ext, atob(data.slice(0, 16)))) return out({ error: 'bad-audio' }, 400);
        let cover = null;
        if (j.cover?.b64) {
          const cext = String(j.cover.ext || ''), cdata = String(j.cover.b64).replace(/[^A-Za-z0-9+/=]/g, '');
          if (!['jpg', 'png'].includes(cext) || cdata.length > 2_000_000 || !imageOk(cext, atob(cdata.slice(0, 8)))) return out({ error: 'bad-cover' }, 400);
          cover = { ext: cext, data: cdata };
        }
        const id = `song-${Date.now()}`, branch = `upload/${id}`;
        const head = await (await gh(`/git/ref/heads/${BRANCH}`)).json();
        const mk = await gh('/git/refs', { method: 'POST', body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: head.object.sha }) });
        if (!mk.ok) return out({ error: 'github', step: 'branch', status: mk.status }, 502);
        const put = async (name, content, msg) => gh(`/contents/src/songs/${name}`, { method: 'PUT', body: `{"message":${JSON.stringify(msg)},"branch":${JSON.stringify(branch)},"content":"${content}"}` });
        let r = await put(`${id}.${ext}`, data, `New song: ${title}`);
        if (!r.ok) return out({ error: 'github', step: 'audio', status: r.status }, 502);
        if (cover) await put(`${id}.cover.${cover.ext}`, cover.data, `Cover for ${title}`);
        // a cover of an existing song: the singer's voice plays together with the YouTube clip
        const yt = /^[A-Za-z0-9_-]{11}$/.test(String(j.yt || '')) ? String(j.yt) : null;
        const ytStart = yt ? Math.max(0, Math.min(3600, Number(j.ytStart) || 0)) : undefined;
        const meta = { title, artist, by, created: new Date().toISOString().slice(0, 10), ...(yt ? { yt, ytStart: Math.round(ytStart * 100) / 100 } : {}) };
        r = await put(`${id}.json`, b64(new TextEncoder().encode(JSON.stringify(meta, null, 2))), `Song info: ${title}`);
        const raw = `https://raw.githubusercontent.com/${REPO}/${branch}/src/songs`;
        const pr = await gh('/pulls', { method: 'POST', body: JSON.stringify({
          title: `${yt ? 'קאבר' : 'שיר חדש'}: ${title}${artist ? ` (${artist})` : ''}`, head: branch, base: BRANCH,
          body: `**${title}**${artist ? ` · ${artist}` : ''}${by ? `\nהועלה על ידי: ${by}` : ''}\n\n[▶ השיר](${raw}/${id}.${ext})\n\nמאשרים או דוחים במצב מנהל באתר.\n<!--poca ${JSON.stringify({ kind: 'song', member: title, group: artist, by, ext, coverExt: cover?.ext || null, yt, ytStart })}-->`
        }) });
        if (!pr.ok) return out({ error: 'github', step: 'pr', status: pr.status }, 502);
        return out({ ok: true, id });
      }

      // ---- admin mode: list / approve / reject waiting cards ----
      if (action) {
        const pw = req.headers.get('X-Admin-Password') || '';
        if (!env.ADMIN_PASSWORD) return out({ error: 'no-admin-password' }, 500);
        if (!safeEqual(pw, env.ADMIN_PASSWORD)) { await new Promise((r) => setTimeout(r, 800)); return out({ error: 'bad-password' }, 401); }
        if (action === 'login') return out({ ok: true });
        if (action === 'pending') {
          const r = await gh('/pulls?state=open&per_page=100');
          if (!r.ok) return out({ error: 'github', status: r.status }, 502);
          const list = (await r.json()).filter((p) => p.head?.ref?.startsWith('upload/')).map((p) => {
            let meta = {}; try { meta = JSON.parse((/<!--poca (.*?)-->/.exec(p.body || '') || [])[1] || '{}'); } catch (e) { /* */ }
            const id = p.head.ref.slice(7), base = `https://raw.githubusercontent.com/${REPO}/${p.head.ref}/src`;
            if (meta.kind === 'song') return { pr: p.number, id, title: p.title, ...meta, audio: `${base}/songs/${id}.${meta.ext}`, image: meta.coverExt ? `${base}/songs/${id}.cover.${meta.coverExt}` : null, created: p.created_at };
            return { pr: p.number, id, title: p.title, ...meta, image: `${base}/cards/${id}.${meta.ext || 'jpg'}`, created: p.created_at };
          });
          return out({ ok: true, list });
        }
        if (action === 'approve' || action === 'reject') {
          const { pr, rarity } = await req.json();
          if (!Number.isInteger(pr)) return out({ error: 'bad-pr' }, 400);
          const info = await (await gh(`/pulls/${pr}`)).json();
          if (!info?.head?.ref?.startsWith('upload/')) return out({ error: 'not-upload' }, 400);
          if (action === 'approve' && RARITY_SLOTS[rarity]) {
            // move the photo to a free card slot of the chosen rarity before merging
            const ref = info.head.ref, cur = ref.slice(7), mm = /^([a-z0-9]+)-(\d+)-(\d)$/.exec(cur);
            if (mm && !RARITY_SLOTS[rarity].includes(+mm[3])) {
              const ls = await (await gh(`/contents/src/cards?ref=${BRANCH}`)).json();
              const taken = new Set(ls.map((x) => x.name.replace(/\.[^.]+$/, '')));
              const others = await (await gh('/pulls?state=open&per_page=100')).json();
              others.forEach((p) => { if (p.number !== pr && p.head?.ref?.startsWith('upload/')) taken.add(p.head.ref.slice(7)); });
              const j = RARITY_SLOTS[rarity].find((n) => !taken.has(`${mm[1]}-${mm[2]}-${n}`));
              if (j === undefined) return out({ error: 'rarity-full' }, 409);
              const nid = `${mm[1]}-${mm[2]}-${j}`;
              const files = (await (await gh(`/contents/src/cards?ref=${encodeURIComponent(ref)}`)).json()).filter((x) => x.name.startsWith(`${cur}.`));
              for (const fl of files) {
                const full = await (await gh(`/contents/src/cards/${fl.name}?ref=${encodeURIComponent(ref)}`)).json();
                const newName = nid + fl.name.slice(cur.length);
                const put = await gh(`/contents/src/cards/${newName}`, { method: 'PUT', body: `{"message":"Card ${cur} becomes ${nid}","branch":${JSON.stringify(ref)},"content":"${(full.content || '').replace(/\s/g, '')}"}` });
                if (!put.ok) return out({ error: 'move-failed', status: put.status }, 502);
                await gh(`/contents/src/cards/${fl.name}`, { method: 'DELETE', body: JSON.stringify({ message: `Card ${cur} becomes ${nid}`, sha: full.sha, branch: ref }) });
              }
            }
          }
          if (action === 'approve') {
            const m = await gh(`/pulls/${pr}/merge`, { method: 'PUT', body: JSON.stringify({ merge_method: 'squash' }) });
            if (!m.ok) return out({ error: 'merge-failed', status: m.status }, 502);
          } else {
            await gh(`/pulls/${pr}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) });
          }
          await gh(`/git/refs/heads/${info.head.ref}`, { method: 'DELETE' });
          return out({ ok: true });
        }
        if (action === 'pack') {
          // a band photo for the band's pack, straight onto the site (admin only)
          const { gid, b64: content, credit } = await req.json();
          if (!/^[a-z0-9]{1,20}$/.test(String(gid))) return out({ error: 'bad-band' }, 400);
          const data = String(content || '').replace(/[^A-Za-z0-9+/=]/g, '');
          if (!data || data.length > 4_000_000) return out({ error: 'too-big' }, 400);
          const head = Uint8Array.from(atob(data.slice(0, 16)), (ch) => ch.charCodeAt(0));
          if (!(head[0] === 0xff && head[1] === 0xd8)) return out({ error: 'bad-type' }, 400);
          const ls = await (await gh(`/contents/src/packs?ref=${BRANCH}`)).json();
          const shaOf = (name) => (Array.isArray(ls) ? ls.find((x) => x.name === name)?.sha : undefined);
          // any old photo of this band in another format goes away
          for (const x of (Array.isArray(ls) ? ls : []).filter((x) => x.name !== `${gid}.jpg` && new RegExp(`^${gid}\\.(jpeg|png|webp)$`).test(x.name))) {
            await gh(`/contents/src/packs/${x.name}`, { method: 'DELETE', body: JSON.stringify({ message: `Pack photo ${gid}: replace`, sha: x.sha, branch: BRANCH }) });
          }
          const sha = shaOf(`${gid}.jpg`);
          const put = await gh(`/contents/src/packs/${gid}.jpg`, { method: 'PUT', body: `{"message":"Pack photo for ${gid} (admin)","branch":"${BRANCH}",${sha ? `"sha":"${sha}",` : ''}"content":"${data}"}` });
          if (!put.ok) return out({ error: 'github', status: put.status }, 502);
          const c = String(credit || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 200);
          if (c) {
            const json = b64(new TextEncoder().encode(JSON.stringify({ credit: c, license: '' }, null, 2)));
            const csha = shaOf(`${gid}.credit.json`);
            await gh(`/contents/src/packs/${gid}.credit.json`, { method: 'PUT', body: JSON.stringify({ message: `Pack photo credit for ${gid}`, content: json, branch: BRANCH, ...(csha ? { sha: csha } : {}) }) });
          }
          return out({ ok: true });
        }
        if (action === 'delete') {
          // remove a card that's already on the site (its photo/video and credit file)
          const { id } = await req.json();
          if (!/^([a-z0-9]+-\d{1,2}-\d|aegyo-[a-z0-9]+-\d{1,2}|song-\d{10,16})$/.test(String(id))) return out({ error: 'bad-id' }, 400);
          const dir = String(id).startsWith('song-') ? 'songs' : 'cards';
          const ls = await gh(`/contents/src/${dir}?ref=${BRANCH}`);
          if (!ls.ok) return out({ error: 'github', status: ls.status }, 502);
          const files = (await ls.json()).filter((x) => x.name.startsWith(`${id}.`));
          if (!files.length) return out({ error: 'not-found' }, 404);
          for (const fl of files) {
            const d = await gh(`/contents/src/${dir}/${fl.name}`, { method: 'DELETE', body: JSON.stringify({ message: `Remove ${dir === 'songs' ? 'song' : 'card'} ${id} (admin)`, sha: fl.sha, branch: BRANCH }) });
            if (!d.ok) return out({ error: 'delete-failed', status: d.status }, 502);
          }
          return out({ ok: true });
        }
        return out({ error: 'bad-action' }, 400);
      }
      if (req.method !== 'POST') return out({ ok: true, hello: 'POCA·LAND upload worker is running' });
      const f = await req.formData();
      if (f.get('website')) return out({ ok: true }); // bots fill the hidden field
      const isVideo = f.get('kind') === 'video';
      const gid = String(f.get('gid') || ''), mi = String(f.get('mi') || '');
      if (!/^[a-z0-9]{1,20}$/.test(gid) || !(/^\d{1,2}$/.test(mi) || (isVideo && mi === 'band'))) return out({ error: 'bad-member' }, 400);
      const clean = (k, n) => String(f.get(k) || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
      const member = clean('member', 40), group = clean('group', 40), credit = clean('credit', 200), by = clean('by', 40);
      let ext, content;
      if (isVideo) {
        // The browser sends the video already as base64, so the worker only passes it on (keeps it within the free plan's CPU limit)
        content = String(f.get('b64') || '').replace(/[^A-Za-z0-9+/=]/g, '');
        if (content.length > 21_000_000) return out({ error: 'too-big' }, 400);
        const head = atob(content.slice(0, 32));
        ext = f.get('ext') === 'webm' ? 'webm' : 'mp4';
        const isWebm = head.charCodeAt(0) === 0x1a && head.charCodeAt(1) === 0x45 && head.charCodeAt(2) === 0xdf && head.charCodeAt(3) === 0xa3;
        if (ext === 'webm' ? !isWebm : !/ftyp|moov|wide|mdat/.test(head.slice(4, 8))) return out({ error: 'bad-type' }, 400);
      } else {
        const img = f.get('image');
        if (!img || typeof img === 'string') return out({ error: 'no-image' }, 400);
        ext = TYPES[img.type];
        if (!ext) return out({ error: 'bad-type' }, 400);
        if (img.size > 3_000_000) return out({ error: 'too-big' }, 400);
        const bytes = new Uint8Array(await img.arrayBuffer());
        if (!looksLikeImage(bytes)) return out({ error: 'bad-type' }, 400);
        content = b64(bytes);
      }

      // Which card slots already have media (on the site, or waiting for approval)?
      const ls = await gh(`/contents/src/cards?ref=${BRANCH}`);
      if (!ls.ok) return out({ error: 'github', step: 'list', status: ls.status }, 502);
      const taken = new Set((await ls.json()).map((x) => x.name.replace(/\.[^.]+$/, '')));
      const open = await gh('/pulls?state=open&per_page=100');
      if (open.ok) (await open.json()).forEach((p) => { if (p.head?.ref?.startsWith('upload/')) taken.add(p.head.ref.slice(7)); });
      let id;
      if (isVideo && mi === 'band') { for (let n = 0; n < 50 && !id; n++) if (!taken.has(`aegyo-${gid}-${n}`)) id = `aegyo-${gid}-${n}`; }
      else if (isVideo) { if (!taken.has(`${gid}-${mi}-7`)) id = `${gid}-${mi}-7`; } // a member's aegyo card
      else { const j = SLOTS.find((n) => !taken.has(`${gid}-${mi}-${n}`)); if (j !== undefined) id = `${gid}-${mi}-${j}`; }
      if (!id) return out({ error: 'full' }, 409);
      const branch = `upload/${id}`;

      const head = await (await gh(`/git/ref/heads/${BRANCH}`)).json();
      let mk = await gh('/git/refs', { method: 'POST', body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: head.object.sha }) });
      if (mk.status === 422) mk = await gh(`/git/refs/heads/${branch}`, { method: 'PATCH', body: JSON.stringify({ sha: head.object.sha, force: true }) }); // left over from a rejected upload
      if (!mk.ok) return out({ error: 'github', step: 'branch', status: mk.status }, 502);
      // built by hand so a big video isn't copied through JSON.stringify
      const body = `{"message":${JSON.stringify(`New card ${isVideo ? 'video' : 'photo'}: ${member} (${group})`)},"branch":${JSON.stringify(branch)},"content":"${content}"}`;
      const put = await gh(`/contents/src/cards/${id}.${ext}`, { method: 'PUT', body });
      if (!put.ok) return out({ error: 'github', step: 'file', status: put.status }, 502);
      if (credit) {
        const json = new TextEncoder().encode(JSON.stringify({ credit, license: '' }, null, 2));
        await gh(`/contents/src/cards/${id}.credit.json`, { method: 'PUT', body: JSON.stringify({ message: `Credit for ${id}`, content: b64(json), branch }) });
      }
      const raw = `https://raw.githubusercontent.com/${REPO}/${branch}/src/cards/${id}.${ext}`;
      const pr = await gh('/pulls', { method: 'POST', body: JSON.stringify({
        title: `${isVideo ? 'סרטון אגיו' : 'קלף חדש'}: ${member} (${group})`, head: branch, base: BRANCH,
        body: `**${member}** · ${group} · קלף \`${id}\`\n${by ? `הועלה על ידי: ${by}\n` : ''}${credit ? `קרדיט: ${credit}\n` : ''}\n${isVideo ? `[▶ הסרטון](${raw})` : `<img src="${raw}" width="300">`}\n\nמאשרים או דוחים במצב מנהל באתר.\n<!--poca ${JSON.stringify({ member, group, credit, by, ext, video: isVideo })}-->`
      }) });
      if (!pr.ok) return out({ error: 'github', step: 'pr', status: pr.status }, 502);
      return out({ ok: true, id });
    } catch (e) {
      return out({ error: 'server' }, 500);
    }
  }
};
