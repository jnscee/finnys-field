'use strict';
// 설치된 게임으로 실제 GitHub 저장소에서 업데이트가 되는지 확인한다 (빌드 검사용).
// 설치 정보를 "아주 오래된 커밋"인 것처럼 바꾸고 파일 두 개의 해시를 틀리게 해서, 그 두 개를 새로 받는지 본다.
// 사용법: node update-check.cjs <설치된 resources/app 폴더>
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const appDir = path.resolve(process.argv[2]);
const updater = require(path.join(appDir, 'updater.cjs'));
(async () => {
  const bundle = JSON.parse(fs.readFileSync(path.join(appDir, 'bundle.json'), 'utf8'));
  const names = Object.keys(bundle.files);
  if (names.length < 50 || !bundle.files['index.html'] || !bundle.files['desktop-gpu.js']) throw new Error('bundle.json is incomplete: ' + names.length + ' files');
  const stale = { commit: '0'.repeat(40), date: '2000-01-01T00:00:00Z', files: { ...bundle.files, 'index.html': '1'.repeat(40), 'game.js': '2'.repeat(40) } };
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'finny-update-'));
  const options = { bundleDir: path.join(appDir, 'game'), bundleManifest: stale, dataDir, log: console.log };
  const result = await updater.check(options);
  console.log(JSON.stringify(result));
  if (result.status !== 'updated') throw new Error('expected an update, got ' + JSON.stringify(result));
  const active = updater.resolve(options);
  if (active.source !== 'update') throw new Error('update folder is not active');
  const index = fs.readFileSync(path.join(active.root, 'index.html'), 'utf8');
  if (!index.includes('src="desktop-gpu.js?') || index.includes('class="past-game"')) throw new Error('index.html was not prepared for the desktop edition');
  for (const name of ['game.js', 'model.js', 'desktop-gpu.js', 'assets/estate-manor.webp', 'assets/estate-fittings.webp']) if (!fs.statSync(path.join(active.root, name)).size) throw new Error('missing ' + name);
  if (result.changed < 2) throw new Error('expected at least two downloads, got ' + result.changed);
  const again = await updater.check(options);
  if (again.status !== 'current') throw new Error('second check should find nothing new: ' + JSON.stringify(again));
  console.log('update check passed:', result.changed, 'downloaded of', result.total);
})().catch(error => { console.error(error); process.exit(1); });
