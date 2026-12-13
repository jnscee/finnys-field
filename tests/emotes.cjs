const assert=require('assert');const E=require('../emotes.js');
assert.deepStrictEqual(E.pick('bard','[당황] 어?'),{emo:'panic',text:'어?'});
assert.deepStrictEqual(E.pick('agni','[당황] 어?'),{emo:'',text:'어?'});
assert.strictEqual(E.pick('meyrin','(와장창) ……엎었습니다요.').emo,'panic');
assert.strictEqual(E.pick('tanaka','호호호.').emo,'happy');
assert.strictEqual(E.pick('ciel','뭐?!').emo,'shock');
assert.strictEqual(E.pick('finnian','진짜 하나도 안 터지더라고요!!').emo,'happy');
assert.strictEqual(E.pick('sebastian','……다 들립니다, 두 분.').emo,'panic');
assert.strictEqual(E.pick('sebastian','좋은 아침입니다.').emo,'');
for (const id of ['finnian','sebastian','ciel','bard','tanaka','soma','grey','snake']) {
  assert.strictEqual(E.pick(id,'x','angry').emo,'');
  assert.deepStrictEqual(E.pick(id,'[화남] 그만해!'),{emo:'',text:'그만해!'});
}
assert.strictEqual(E.pick('meyrin','x','angry').emo,'angry');
assert.strictEqual(E.pick('bard','[기본] 아!!').emo,'');
assert.strictEqual(E.pick('sebastian','잡은 것은 출하하거나 주방으로').emo,'');
assert.strictEqual(E.pick('finnian','제 걸요? 헤헤, 저도').emo,'happy');

const fs = require('node:fs');
const path = require('node:path');
const file = name => fs.readFileSync(path.join(__dirname, '..', name));
const css = file('dialogue-stage.css').toString();
const tags = ['기쁨','당황','화남','놀람'];
for (const id of ['lizzy','soma','grey','snake']) {
  for (const [i, kind] of E.KINDS.entries()) {
    assert.deepStrictEqual(E.pick(id, '[' + tags[i] + '] 어?'), {emo:kind==='angry'&&id!=='lizzy'?'':kind, text:'어?'});
  }
  assert.strictEqual(E.pick(id, '안녕.').emo,'');
  const url = 'assets/emote-' + id + '.webp';
  assert(css.includes(url));
  const img = file(url);
  assert.strictEqual(img.toString('ascii',12,16),'VP8X');
  assert.strictEqual(img.readUIntLE(24,3)+1,4096);
  assert.strictEqual(img.readUIntLE(27,3)+1,1024);
}
for (const id of ['scout','wren','maddock']) {
  const url = 'assets/npc-' + id + '-portrait.webp';
  assert(css.includes(url));
  const img = file(url);
  assert.strictEqual(img.readUIntLE(24,3)+1,1024);
  assert.strictEqual(img.readUIntLE(27,3)+1,1024);
}
console.log('emotes ok');
