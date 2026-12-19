'use strict';
// node --test tests/desktop-compat.cjs tests/desktop-update.cjs
// Run the installed entry point and renderer code with no network, real window or disk saves.
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const game = read('game.js'), main = read('windows/main.cjs'), desktop = read('windows/desktop-gpu.js');
const model = new vm.Script(read('model.js'));
const url = 'finny://garden/index.html', restart = 'finny://garden/__restart';
const flush = () => new Promise(resolve => setImmediate(resolve));
function section(from, to) {
  const a = game.indexOf(from), b = game.indexOf(to, a);
  assert(a >= 0 && b > a, 'game save hook moved');
  return game.slice(a, b);
}
const hook = section('function saved(show=false)', 'function showSavedStatus') +
  section("window.addEventListener('finny-save-before-update'", "window.addEventListener('beforeunload'");

// Only the DOM operations used by the update banner. Deliver mutations on a microtask.
function renderer(navigate, timers, options) {
  const observers = new Map();
  class MutationObserver {
    constructor(callback) { this.callback = callback; }
    observe(el) { if (!observers.has(this)) observers.set(this, new Set()); observers.get(this).add(el); }
    disconnect() { observers.delete(this); }
  }
  function changed(el) {
    for (const [o, elements] of observers) if (elements.has(el)) {
      queueMicrotask(() => { if (observers.has(o)) o.callback(); });
    }
  }
  class Element extends EventTarget {
    constructor(tag) {
      super();
      this.tag = tag; this.children = []; this.style = {}; this.dataset = {};
      this.classList = { contains: key => key === 'hidden' && this.hidden };
    }
    setAttribute(k, v) { this[k] = v; }
    append(...nodes) { for (const el of nodes) { el.parent = this; this.children.push(el); } changed(this); }
    get isConnected() { return !!this.parent; }
    remove() {
      if (!this.parent) return;
      this.parent.children = this.parent.children.filter(el => el !== this);
      changed(this.parent); this.parent = null;
    }
    querySelectorAll(tag) { return this.children.filter(el => el.tag === tag); }
    querySelector(tag) { return this.querySelectorAll(tag)[0]; }
  }
  const body = new Element('body');
  for (const id of ['startScreen','modal','loading']) {
    body.append(Object.assign(new Element('section'), { id, hidden: id === 'modal' }));
  }
  const get = id => body.children.find(el => el.id === id);
  const hide = (id, hidden) => { get(id).hidden = hidden; changed(get(id)); };
  const document = Object.assign(new EventTarget(), { readyState:'loading', body, getElementById:get,
    createElement:tag => new Element(tag) });
  const window = Object.assign(new EventTarget(), { WorldRenderer:class {} });
  const location = { protocol:'finny:', get href() { return url; }, set href(value) { navigate(value); } };
  const storage = new Map();
  const ctx = vm.createContext({ window, document, location, Event, CustomEvent, MutationObserver, ...timers,
    localStorage:{ getItem:key => storage.get(key) ?? null, setItem:(key,value) => storage.set(key,value) },
    started:false, modalType:'', transition:false, toast() {} });
  model.runInContext(ctx);
  ctx.F = window.FarmModel;
  ctx.S = ctx.F.newGame();
  if (!options.noHandler) vm.runInContext(hook, ctx);
  const run = script => vm.runInContext(script, ctx);
  const install = () => run(desktop);
  if (!options.legacy) install();
  const box = () => get('finnyUpdate');
  return { ctx, run, get, hide, box, install, buttons:() => box().querySelectorAll('button'),
    play() { ctx.started = true; hide('startScreen', true); },
    ready() { window.GardenScene = {}; hide('loading', true); },
    load() {
      document.readyState = 'interactive'; document.dispatchEvent(new Event('DOMContentLoaded'));
      document.readyState = 'complete'; window.dispatchEvent(new Event('load'));
    } };
}

// Fake only Electron, network completion and time. main.cjs still registers its actual
// protocol handler, starts the window, waits for the update and handles navigation.
async function launch(t, options = {}) {
  t.mock.timers.enable({ apis:['setTimeout'] });
  const timers = { setTimeout, clearTimeout };
  const pending = Promise.withResolvers();
  const page = new EventEmitter(), win = new EventEmitter(), calls = [], loads = [], actions = [];
  let currentURL, root = 'installed', closed = false, handle;
  function navigate(target) {
    let blocked = false;
    page.emit('will-navigate', { preventDefault() { blocked = true; } }, target);
    assert(blocked);
  }
  const ui = renderer(navigate, timers, options);
  Object.assign(page, { getURL:() => currentURL, setWindowOpenHandler() {}, isDestroyed:() => closed,
    isLoadingMainFrame:() => !!page.loading,
    async executeJavaScript(script) {
      if (!script.includes('finnyUpdate')) return; // power/display notification
      calls.push(currentURL);
      if (options.rejectOnce && calls.length === 1) throw Error('context temporarily unavailable');
      if (options.hold) await options.hold.promise;
      const result = ui.run(script);
      if (options.lostAck && calls.length === 1) throw Error('lost acknowledgement');
      return result;
    } });
  Object.assign(win, { webContents:page, removeMenu() {}, getBounds:() => ({}), isDestroyed:() => closed,
    async loadURL(target) { currentURL = target; loads.push(target); } });
  const noop = () => {};
  const app = Object.assign(new EventEmitter(), { setAppUserModelId:noop, setPath:noop, getPath:() => 'scratch', whenReady:async () => {},
    requestSingleInstanceLock:() => true, relaunch:() => actions.push('relaunch'), quit:() => actions.push('quit') });
  const screen = Object.assign(new EventEmitter(), { getDisplayMatching:() => ({id:1}),
    getPrimaryDisplay:() => ({workArea:{x:0,y:0,width:1366,height:820}}) });
  const electron = { app, screen, powerMonitor:new EventEmitter(), BrowserWindow:class { constructor() { return win; } },
    nativeImage:{ createFromPath:noop }, session:{defaultSession:{setPermissionRequestHandler:noop}},
    protocol:{ registerSchemesAsPrivileged:noop, handle:(_, fn) => { handle = fn; } }, net:{ fetch:s => s } };
  const modules = { electron, 'node:fs':{ readFileSync:() => '{}', mkdirSync:noop, appendFileSync:noop },
    './updater.cjs':{ cleanup:noop, resolve:() => ({root}), check:() => pending.promise } };
  vm.runInNewContext(main, { __dirname, process:{platform:'win32',execPath:'game.exe'}, ...timers,
    require:name => modules[name] || require(name), URL, Event });
  await flush();
  return { ...ui, actions, loads, calls, page, navigate,
    root:() => handle({url}),
    close() { closed = true; win.emit('closed'); },
    async advance(ms) { t.mock.timers.tick(ms); await flush(); },
    async finish(status = 'updated') {
      if (status === 'updated') root = 'downloaded';
      if (status === 'reject') pending.reject(Error('offline'));
      else pending.resolve({status});
      await flush();
    },
    async loaded(ready = true) {
      if (ready) ui.ready();
      ui.load();
      page.emit('did-finish-load');
      await flush();
    },
    async splash() {
      currentURL = loads[0]; page.emit('did-finish-load'); currentURL = url; await flush();
    } };
}

test('fast download selects the new root once, without a restart', async t => {
  const h = await launch(t);
  await h.advance(9999);
  await h.finish();
  await h.loaded();
  const notice = h.get('finnyUpdated');
  assert.match(notice.textContent, /업데이트했습니다/);
  assert(!h.box());
  await h.advance(5999);
  assert.notEqual(notice.style.opacity, '0');
  await h.advance(1);
  assert.equal(notice.style.opacity, '0');
  await h.advance(600);
  assert(!h.get('finnyUpdated'));
  assert.match(h.root(), /downloaded\/index\.html$/);
  assert.deepEqual(h.loads.slice(1), [url]);
  assert.deepEqual(h.calls, [url]);
  assert.deepEqual(h.actions, []);
});

test('fast update notice ignores splash, waits for the game, and retries transient errors', async t => {
  const h = await launch(t, {rejectOnce:true});
  await h.finish();
  await h.splash();
  assert.deepEqual(h.calls, []);
  await h.loaded(false);
  await h.advance(250);
  assert(!h.get('finnyUpdated'));
  h.ready();
  await h.advance(500);
  assert(h.get('finnyUpdated'));
  assert(!h.box());
  assert.deepEqual(h.actions, []);
});

for (const [status,ms] of [['skipped',0],['reject',0],['skipped',15000],['current',15000],['reject',15000]]) {
  test(status + ' at ' + ms + 'ms keeps the installed game without a banner', async t => {
    const h = await launch(t);
    await h.advance(ms);
    await h.finish(status);
    await h.loaded();
    await h.advance(10000);
    assert.deepEqual(h.loads.slice(1), [url]);
    assert.match(h.root(), /installed\/index\.html$/);
    assert.deepEqual(h.calls, []);
    assert.deepEqual(h.actions, []);
  });
}

test('10s fallback, completion during load, splash ignored, then exactly one title restart', async t => {
  const h = await launch(t);
  await h.advance(9999);
  assert.equal(h.loads.length, 1);
  await h.advance(1);
  assert.equal(h.loads[1], url);
  await h.finish();
  await h.splash();
  assert.deepEqual(h.calls, []);
  assert.match(h.root(), /installed\/index\.html$/);
  await h.loaded();
  assert.match(h.box().querySelector('span').textContent, /바로 다시 시작/);
  h.page.emit('did-finish-load');
  await h.advance(1199);
  assert.deepEqual(h.actions, []);
  await h.advance(1);
  assert.deepEqual(h.calls, [url]);
  assert.deepEqual(h.actions, ['relaunch','quit']);
  assert.equal(h.ctx.F.loadSlot('auto'), null);
  h.navigate(restart);
  assert.equal(h.actions.length, 2);
});

test('network completes after game load, rejected script and unready game both retry', async t => {
  const h = await launch(t, {rejectOnce:true});
  await h.advance(10000);
  await h.loaded(false);
  await h.finish();
  assert.equal(h.calls.length, 1);
  await h.advance(250);
  assert.equal(h.calls.length, 2);
  assert(!h.box());
  h.ready();
  await h.advance(500);
  assert.equal(h.calls.length, 3);
  assert(h.box());
  await h.advance(1200);
  assert.deepEqual(h.actions, ['relaunch','quit']);
});

test('overlapping load events cannot double-send, even while execution is pending', async t => {
  const hold = Promise.withResolvers();
  const h = await launch(t,{hold});
  await h.advance(10000);
  await h.finish();
  h.page.loading = true;
  await h.loaded();
  assert.deepEqual(h.calls, []);
  h.page.loading = false;
  await h.advance(250);
  h.page.emit('did-finish-load');
  assert.equal(h.calls.length, 1);
  hold.resolve();
  await h.advance(0);
  assert(h.box());
  await h.advance(1200);
  assert.deepEqual(h.actions, ['relaunch','quit']);
});

test('a closed window cancels pending retries and late delivery', async t => {
  const h = await launch(t,{rejectOnce:true});
  await h.advance(10000);
  await h.finish();
  await h.loaded();
  h.close();
  await h.advance(10000);
  assert.equal(h.calls.length, 1);
  assert(!h.box());
});

test('closing before the download finishes prevents delivery', async t => {
  const h = await launch(t);
  await h.advance(10000);
  await h.loaded();
  h.close();
  await h.finish();
  assert.deepEqual(h.calls, []);
});

async function bannerInPlay(t, options) {
  const h = await launch(t, options);
  await h.advance(10000);
  await h.loaded();
  h.play();
  await h.finish();
  assert(h.box());
  assert.equal(h.buttons().length, 2);
  return h;
}

test('play never auto-restarts; later survives lost acknowledgement and new mutations', async t => {
  const h = await bannerInPlay(t,{lostAck:true});
  h.buttons()[1].onclick();
  await h.advance(250);
  assert.equal(h.calls.length, 2);
  h.hide('startScreen', false);
  await h.advance(60000);
  assert(!h.box());
  assert.deepEqual(h.actions, []);
  assert.equal(h.ctx.F.loadSlot('auto'), null);
});

test('starting at 1199ms keeps both actions; explicit restart saves only the auto slot', async t => {
  const h = await launch(t);
  await h.advance(10000);
  await h.loaded();
  await h.finish();
  const [now, later] = h.buttons();
  await h.advance(1199);
  h.play();
  await h.advance(1); // timer sees the new state even if mutation delivery is delayed
  assert.deepEqual(h.actions, []);
  assert.deepEqual(h.buttons(), [now, later]);
  assert(h.buttons().every(b => b.style.display !== 'none'));
  const {F,S} = h.ctx;
  assert(F.saveSlot(S,1).ok);
  S.day = 7;
  now.onclick();
  assert.equal(F.loadSlot('auto').day, 7);
  assert.equal(F.loadSlot(1).day, 1);
  assert.deepEqual(h.actions, ['relaunch','quit']);
});

for (const state of ['slot menu','map loading','pointerdown','started before title hidden','removed banner']) {
  test('countdown stops on ' + state, async t => {
    const h = await launch(t);
    await h.advance(10000);
    await h.finish();
    await h.loaded();
    await h.advance(1199);
    if (state === 'slot menu') h.hide('modal',false);
    if (state === 'map loading') h.hide('loading',false);
    if (state === 'pointerdown') h.get('startScreen').dispatchEvent(new Event('pointerdown'));
    if (state === 'started before title hidden') h.ctx.started = true;
    if (state === 'removed banner') h.box().remove();
    await flush();
    await h.advance(2000);
    assert.deepEqual(h.actions, []);
    if (state !== 'removed banner') {
      assert.equal(h.buttons().length, 2);
      assert(h.buttons().every(b => b.style.display !== 'none'));
      h.buttons()[1].onclick();
      assert(!h.box());
    }
  });
}

test('quota failure, exception and map transition keep play open; retry persists before relaunch', async t => {
  const h = await bannerInPlay(t);
  await h.advance(60000);
  const [now] = h.buttons(), {F,S,localStorage} = h.ctx;
  const setItem = localStorage.setItem, save = F.save;
  localStorage.setItem = () => { throw Error('quota'); };
  now.onclick();
  assert.match(h.box().querySelector('span').textContent, /저장/);
  localStorage.setItem = setItem;
  F.save = () => { throw Error('save failed'); };
  now.onclick();
  F.save = save;
  h.ctx.transition = true;
  now.onclick();
  assert.match(h.box().querySelector('span').textContent, /화면 전환/);
  assert.deepEqual(h.actions, []);
  assert.equal(F.loadSlot('auto'),null);
  assert(!now.disabled);
  h.ctx.transition = false;
  S.day = 12;
  localStorage.setItem = (...args) => { h.actions.push('save'); setItem(...args); };
  now.onclick();
  assert.deepEqual(h.actions, ['save','relaunch','quit']);
  assert.equal(F.loadSlot('auto').day, 12);
});

test('missing game handler cannot authorize a restart', async t => {
  const h = await bannerInPlay(t,{noHandler:true});
  h.buttons()[0].onclick();
  assert.deepEqual(h.actions, []);
  assert(h.box());
});

test('old shell: pre-existing banner is found; plain Event still vetoes a failed save', async t => {
  const h = await launch(t, {legacy:true});
  const {document,window,F} = h.ctx;
  const box = document.createElement('div');
  box.id = 'finnyUpdate';
  box.append(document.createElement('span'),document.createElement('button'),document.createElement('button'));
  document.body.append(box);
  h.install();
  await h.loaded(false);
  assert.equal(box.style.display,'none');
  h.ready();
  await flush();
  assert.equal(box.style.display,'flex');
  await h.advance(1199);
  h.play();
  await h.advance(1);
  assert.deepEqual(h.actions, []);
  F.save = () => ({ok:false});
  assert.equal(window.dispatchEvent(new Event('finny-save-before-update',{cancelable:true})),false);
});

test('restoring a minimized title gives a fresh countdown; hidden time does not count', async t => {
  const h = await launch(t);
  const visibility = hidden => {
    h.ctx.document.hidden = hidden;
    h.ctx.document.dispatchEvent(new Event('visibilitychange'));
  };
  await h.advance(10000);
  await h.loaded();
  visibility(true);
  await h.finish();
  await h.advance(5000);
  visibility(false);
  await h.advance(1199);
  visibility(true);
  await h.advance(10000);
  visibility(false);
  await h.advance(1199);
  assert.deepEqual(h.actions, []);
  await h.advance(1);
  assert.equal(h.get('startScreen').inert, true);
  assert.deepEqual(h.actions, ['relaunch','quit']);
});
