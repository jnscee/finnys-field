'use strict';
// 게임 파일 자동 업데이트.
// 설치판은 게임 파일(html·css·js·그림)만 새로 받는다. 실행 프로그램(Electron, main.cjs)은 설치 파일로만 바뀐다.
//
// 순서
//  1. GitHub에서 main의 최신 커밋을 묻는다. 지금 쓰는 것과 같거나 더 오래됐으면 끝.
//  2. 그 커밋의 파일 목록(경로와 git blob 해시)을 받는다.
//  3. 해시가 같은 파일은 지금 쓰는 폴더에서 복사하고, 다른 파일만 내려받는다.
//     내려받은 파일은 git blob 해시를 직접 계산해 목록과 같은지 확인한다. 하나라도 다르면 전부 버린다.
//  4. 새 폴더가 완성되면 current.json을 바꿔 쓴다. 다음 실행부터 새 폴더를 쓴다.
const fs = require('node:fs');
const fsp = fs.promises;
const path = require('node:path');
const crypto = require('node:crypto');

const REPO = 'jnscee/finnys-field';
const BRANCH = 'main';
const API = `https://api.github.com/repos/${REPO}`;
const RAW = `https://raw.githubusercontent.com/${REPO}`;
const MAX_TOTAL = 400 * 1024 * 1024;   // 받을 파일 크기 합의 상한
const MAX_FILE = 64 * 1024 * 1024;

// 저장소 경로 → 설치판 게임 폴더 안의 경로. 게임에 들어가지 않는 파일은 null.
// windows/build.py의 stage()와 같은 규칙이어야 한다.
function gamePath(repoPath) {
  if (repoPath === 'windows/desktop-gpu.js') return 'desktop-gpu.js';
  if (repoPath === 'index.html' || repoPath === 'manifest.webmanifest') return repoPath;
  if (/^[A-Za-z0-9_.-]+\.(js|css)$/.test(repoPath)) return repoPath;
  if (/^assets\/[A-Za-z0-9_.-]+\.(webp|woff2|png|ico)$/.test(repoPath)) return repoPath;
  return null;
}
const gitBlobSha = buffer => crypto.createHash('sha1').update(`blob ${buffer.length}\0`).update(buffer).digest('hex');
// build.py의 stage()가 index.html에 하는 일과 같다.
function transformIndex(buffer) {
  const text = buffer.toString('utf8'), marker = 'src="windows/desktop-gpu.js?';
  if (text.split(marker).length !== 2) throw new Error('index.html: desktop-gpu.js 경로를 찾지 못했습니다');
  return Buffer.from(text.replace(marker, 'src="desktop-gpu.js?').split('\n').filter(line => !line.includes('class="past-game"')).join('\n'), 'utf8');
}
const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const validManifest = m => !!m && typeof m.commit === 'string' && /^[0-9a-f]{40}$/.test(m.commit) && typeof m.date === 'string' && !Number.isNaN(Date.parse(m.date)) && m.files && typeof m.files === 'object';
const safeName = name => typeof name === 'string' && /^(assets\/)?[A-Za-z0-9_.-]+$/.test(name) && !name.includes('..');

// The packaged index differs from the repository file. New updates store
// its installed hash separately. Older updates still need all referenced scripts.
function complete(dir, manifest) {
  try {
    const html = fs.readFileSync(path.join(dir, 'index.html'));
    if (manifest.indexHash && gitBlobSha(html) !== manifest.indexHash) return false;
    const names = new Set(['game.js']);
    for (const match of html.toString('utf8').matchAll(/(?:src|href)="([A-Za-z0-9_.-]+\.(?:js|css))(?:\?[^"]*)?"/g)) names.add(match[1]);
    for (const name of names) {
      if (!safeName(name) || !manifest.files[name] ||
          gitBlobSha(fs.readFileSync(path.join(dir, name))) !== manifest.files[name]) return false;
    }
    return true;
  } catch { return false; }
}

// 지금 어떤 폴더의 게임을 쓸지 정한다. 내려받은 것이 설치된 것보다 새로울 때만 내려받은 것을 쓴다.
function resolve({ bundleDir, bundleManifest, dataDir }) {
  const bundle = validManifest(bundleManifest) ? bundleManifest : null;
  const current = readJson(path.join(dataDir, 'current.json'));
  if (validManifest(current) && typeof current.dir === 'string' && /^v-[0-9a-f]{12}$/.test(current.dir)) {
    const dir = path.join(dataDir, current.dir);
    const newer = !bundle || Date.parse(current.date) > Date.parse(bundle.date);
    if (newer && complete(dir, current)) return { root: dir, manifest: current, source: 'update' };
  }
  return { root: bundleDir, manifest: bundle, source: 'bundle' };
}

async function request(fetchImpl, url, headers = {}, timeout = 30000) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), timeout);
  try { return await fetchImpl(url, { headers: { 'User-Agent': 'FinnysField-Updater', ...headers }, signal: controller.signal, redirect: 'follow' }); }
  finally { clearTimeout(timer); }
}

// 새 버전을 확인하고, 있으면 내려받아 다음 실행에 쓰도록 준비한다.
// 돌려주는 값: { status: 'current' | 'updated' | 'skipped', commit?, changed?, reason? }
async function check(options) {
  try { return await prepare(options); }
  catch (error) {
    const reason = String(error.message || error);
    options.log?.(reason);
    return { status: 'skipped', reason };
  }
}
async function prepare({ bundleDir, bundleManifest, dataDir, fetchImpl = globalThis.fetch, log = () => {} }) {
  const active = resolve({ bundleDir, bundleManifest, dataDir });
  if (!active.manifest) return { status: 'skipped', reason: '설치 정보(bundle.json)가 없습니다' };
  await fsp.mkdir(dataDir, { recursive: true });
  const etagFile = path.join(dataDir, 'etag.json'), saved = readJson(etagFile);

  // 1. 최신 커밋. 바뀌지 않았으면 304가 오고, 이 요청은 GitHub의 횟수 제한에 들어가지 않는다.
  const head = await request(fetchImpl, `${API}/commits/${BRANCH}`, { Accept: 'application/vnd.github+json', ...(saved?.etag && saved.for === active.manifest.commit ? { 'If-None-Match': saved.etag } : {}) });
  if (head.status === 304) return { status: 'current', commit: active.manifest.commit };
  if (!head.ok) return { status: 'skipped', reason: `최신 커밋 확인 실패 (${head.status})` };
  const info = await head.json(), commit = info?.sha, date = info?.commit?.committer?.date;
  if (!/^[0-9a-f]{40}$/.test(commit || '') || Number.isNaN(Date.parse(date || ''))) return { status: 'skipped', reason: '커밋 정보를 읽지 못했습니다' };
  const remember = () => { const etag = head.headers.get('etag'); if (etag) fs.writeFileSync(etagFile, JSON.stringify({ etag, for: active.manifest.commit })); };
  if (commit === active.manifest.commit) { remember(); return { status: 'current', commit }; }
  if (Date.parse(date) <= Date.parse(active.manifest.date)) return { status: 'current', commit: active.manifest.commit, reason: '설치된 것이 더 새롭습니다' };

  // 2. 파일 목록
  const treeResponse = await request(fetchImpl, `${API}/git/trees/${commit}?recursive=1`, { Accept: 'application/vnd.github+json' });
  if (!treeResponse.ok) return { status: 'skipped', reason: `파일 목록 확인 실패 (${treeResponse.status})` };
  const tree = await treeResponse.json();
  if (tree.truncated || !Array.isArray(tree.tree)) return { status: 'skipped', reason: '파일 목록이 잘려서 왔습니다' };
  const wanted = [];
  for (const entry of tree.tree) {
    if (entry.type !== 'blob') continue;
    const name = gamePath(entry.path);
    if (name && safeName(name) && /^[0-9a-f]{40}$/.test(entry.sha)) wanted.push({ name, repoPath: entry.path, sha: entry.sha, size: Number(entry.size) || 0 });
  }
  if (!wanted.some(f => f.name === 'index.html') || !wanted.some(f => f.name === 'game.js')) return { status: 'skipped', reason: '게임 파일을 찾지 못했습니다' };
  const fetching = wanted.filter(f => active.manifest.files[f.name] !== f.sha);
  if (fetching.some(f => f.size > MAX_FILE) || fetching.reduce((n, f) => n + f.size, 0) > MAX_TOTAL) return { status: 'skipped', reason: '받을 파일이 너무 큽니다' };

  // 3. 새 폴더를 임시 이름으로 만든다
  const dirName = `v-${commit.slice(0, 12)}`, tmp = path.join(dataDir, dirName + '.tmp'), final = path.join(dataDir, dirName);
  await fsp.rm(tmp, { recursive: true, force: true });
  await fsp.mkdir(path.join(tmp, 'assets'), { recursive: true });
  const files = {};
  let changed = 0, downloaded = 0;
  async function one(file) {
    const target = path.join(tmp, file.name);
    const expected = file.name === 'index.html' ? active.manifest.indexHash : file.sha;
    if (expected && active.manifest.files[file.name] === file.sha) {
      try {
        const local = await fsp.readFile(path.join(active.root, file.name));
        if (gitBlobSha(local) === expected) {
          await fsp.writeFile(target, local);
          files[file.name] = file.sha;
          return;
        }
      } catch { /* unavailable local copy: fetch verified data */ }
    }
    downloaded += file.size;
    if (file.size > MAX_FILE || downloaded > MAX_TOTAL) throw new Error('받을 파일이 너무 큽니다');
    const response = await request(fetchImpl, `${RAW}/${commit}/${file.repoPath.split('/').map(encodeURIComponent).join('/')}`, {}, 120000);
    if (!response.ok) throw new Error(`${file.repoPath}: 내려받기 실패 (${response.status})`);
    const body = Buffer.from(await response.arrayBuffer());
    if (gitBlobSha(body) !== file.sha) throw new Error(`${file.repoPath}: 받은 파일이 목록과 다릅니다`);
    await fsp.writeFile(target, file.name === 'index.html' ? transformIndex(body) : body);
    files[file.name] = file.sha; changed++;
  }
  let indexHash;
  try {
    const queue = wanted.slice();
    // Drain in-flight writes before deleting the staging directory.
    let failure;
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (!failure && queue.length) {
        try { await one(queue.shift()); } catch (error) { failure = error; }
      }
    }));
    if (failure) throw failure;
    indexHash = gitBlobSha(await fsp.readFile(path.join(tmp, 'index.html')));
    if (!complete(tmp, { files, indexHash })) throw new Error('게임 시작 파일이 누락되거나 손상됐습니다.');
  } catch (error) {
    await fsp.rm(tmp, { recursive: true, force: true });
    log(String(error.message || error));
    return { status: 'skipped', reason: String(error.message || error) };
  }

  // 4. 완성된 폴더로 바꾸고, current.json을 한 번에 바꿔 쓴다
  await fsp.rm(final, { recursive: true, force: true });
  await fsp.rename(tmp, final);
  const pointer = path.join(dataDir, 'current.json');
  await fsp.writeFile(pointer + '.tmp', JSON.stringify({ commit, date, dir: dirName, files, indexHash }));
  await fsp.rename(pointer + '.tmp', pointer);
  await fsp.rm(etagFile, { force: true });
  return { status: 'updated', commit, changed, total: wanted.length };
}

// 지금 쓰지 않는 예전 폴더와 받다 만 폴더를 지운다. 실행할 때 한 번 부른다.
function cleanup({ dataDir, keep }) {
  let names = [];
  try { names = fs.readdirSync(dataDir); } catch { return; }
  for (const name of names) {
    if (!/^v-[0-9a-f]{12}(\.tmp)?$/.test(name) || name === keep) continue;
    try { fs.rmSync(path.join(dataDir, name), { recursive: true, force: true }); } catch { /* 다음 실행에 다시 시도 */ }
  }
}

module.exports = { check, resolve, cleanup, gamePath, gitBlobSha, transformIndex, REPO, BRANCH };
