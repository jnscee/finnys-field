// 대사를 실행하지 않고 양쪽 분기와 아직 열리지 않은 이벤트까지 읽는다.
// 개발 환경의 Acorn을 우선 사용한다. 패키지 설치가 없는 게임 저장소에서는 Node 내장본을 쓴다.
const fs = require('node:fs'), path = require('node:path');
function parser() {
  try {
    const acorn = require('acorn');
    if (parseInt(acorn.version,10) >= 8) return acorn;
  } catch (e) {
    if (e.code !== 'MODULE_NOT_FOUND') throw e;
  }
  const src = process.binding('natives')['internal/deps/acorn/acorn/dist/acorn'];
  if (!src) throw Error('이 Node 버전에서는 테스트용 acorn 8을 설치해 주세요.');
  const mod = { exports: {} };
  require('node:vm').compileFunction(src, ['module', 'exports'])(mod, mod.exports);
  return mod.exports;
}
const acorn = parser();
const names = { 세바스찬:'sebastian', 타나카:'tanaka', 바르도:'bard', 메이린:'meyrin', 피니안:'finnian', 피니:'finnian', 스네이크:'snake', 시엘:'ciel', 도련님:'ciel' };
const visitors = {
  엘리자베스:'lizzy', 리지:'lizzy', 소마:'soma', 아그니:'agni', 핍스:'phipps', 그레이:'grey',
  니나:'nina', 프랜시스:'frances', 에드워드:'edward', 라우:'lau',
  '찰스 핍스':'phipps', '찰스 그레이':'grey', '니나 홉킨스':'nina',
  '에드워드 미드포드':'edward', '미드포드 후작부인':'frances'
};
Object.assign(names,visitors);
const cast = new Set([...Object.values(names),'scout','maddock','wren']);
const hosts = {flowerShow:'meyrin',summerTasting:'bard',harvestThanks:'tanaka',winterFeast:'sebastian',eggRoll:'ciel',pondDerby:'tanaka',grapeStomp:'bard',snowman:'ciel'};
const tags = {f:'finnian',se:'sebastian',ba:'bard',ta:'tanaka',ci:'ciel',me:'meyrin',sc:'scout',ma:'maddock',wr:'wren'};
const direct = {
  after:'GREET SITU', chatter:'L SHORT TIME TIME_MORE RAIN_TIME RAIN_NIGHT PAIR',
  'talk-plus':'ADD GUEST_ADD', 'ask-more':'others self me worry today',
  together:'PROMPT SELF OTHERS TODAY SELF_MORE TODAY_NIGHT TODAY_MORE ABOUT_ME WORRY BUDDY BUSY',
  model:'DIALOGUE', household:'WELCOME', business:'SAY', game:'OUCH',
  content:'REACT GIFT_NO LEARN_INTRO', guests:'GIFT_NO BYE firstGreeting'
};
const journal = 'journal';
function speaker(file, p, ctx) {
  const [root, a, b, c, d, e] = p, last = p.at(-1);
  if (ctx.explicit) return ctx.explicit;
  if (file==='festivals' && root==='KINDS' && a==='mix' && (p.includes('word') || (p.includes('textContent') && last!=='textContent'))) return 'bard';
  if (file==='story' && last==='summary') return journal;
  if (file==='chatter' && ctx.rain) return ctx.rain;
  if (file==='life' && root==='sebWalk' && last===5) return 'sebastian';
  if (file==='household' && root==='aid' && a==='use' && last===1) return ctx.helper;
  if (file==='estate-life' && p.includes('dialogue')) return 'ciel';
  if (file==='game' && ['playOpening','walkToShop'].includes(root) && last===2) return ctx.actor;
  if (file==='model' && root==='interactNPC' && a==='push:0') return 'sebastian';
  if (last === 'memory' || last === 'remember:2' || (file === 'life' && last === 'say:2') ||
      (last === 'text' && p.includes('unshift:0'))) return journal;
  if (last === 'body' && ctx.from) return names[ctx.from] || ctx.from;
  if ((p.includes('lines') || last==='playLine') && ctx.host) return ctx.host;
  if (p.includes('lines') && ctx.who) return ctx.who;
  if (direct[file]?.split(' ').includes(root)) return a;
  // 계절 인사·이야기 나누기·손님 물어보기 보강 파일
  if (file==='season-plus' && root==='SEASON') return a;
  if (file==='rain-plus' && root==='RAIN') return a;
  if (file==='topics-plus' && (root==='STAFF'||root==='GUEST'))
    return p.length===4 ? a : p.length===5 ? (last===0 ? 'finnian' : last===1 ? a : null) : null;
  if ((file==='talk-topics' && (root==='MORE'||root==='MORE2')) || (file==='guest-topics' && root==='GuestTopics'))
    return p.length===4 ? a : p.length===5 ? (last===0 ? 'finnian' : last===1 ? a : null) : null;
  if (file==='guest-ask') {
    if (['PROMPT','TODAY','ME'].includes(root)) return a;
    if (root==='TALK') return c===0 ? a : null;
    if (root==='SNAKE_DAY'||root==='SNAKE_RAIN') return b===3 ? 'snake' : null;
    if (root==='NOW') return c===1 ? a : null;
  }
  switch (file) {
    case 'npc-life-data':
      if (ctx.pair && last === 1) return ctx.pair;
      if (p.includes('choices') && last === 0) return 'finnian';
      break;
    case 'fest-lines': if (root === 'L') return b; break;
    case 'content':
      if (root === 'RECIPES' && b === 7) return ctx.recipe;
      if (root === 'FEST_YEARS') return hosts[a];
      if (root === 'BONDS' && c === 'lines') return a;
      if (root === 'npcScenes' && p.includes('lines')) return 'tanaka';
      break;
    case 'growth': if (root === 'EV') return c === 2 ? journal : c === 3 ? a : null; break;
    case 'guest-bonds': if (root === 'MORE') return b === 1 ? journal : b === 2 ? a : null; break;
    case 'guests':
      if (root === 'GUESTS' && ['hello','chat','thanks','ask','done','lines'].some(k=>p.includes(k))) return a;
      if (root === 'OUTFITS') return b === 2 ? 'ciel' : b === 4 ? 'nina' : null;
      if (root === 'orderMenu' && (p.includes('lines') || a === 'prompt')) return 'nina';
      if (root === 'wardrobe' && p.includes('lines')) return 'ciel';
      if (root === 'guest' && (last === 'prompt' || p.includes('lines')) && ctx.helper) return ctx.helper;
      break;
    case 'life':
      if (['SCHED','RAIN'].includes(root) && c === 5) return a;
      if (root === 'BOND4') return b === 3 ? journal : b === 2 ? a : null;
      if (root === 'HANG' && b > 0) return a;
      if (root === 'AUDIT') return 'ciel';
      if (p.includes('lines')) return cast.has(last) ? last : hosts[last] || (ctx.sceneTitle === '정원의 고양이' ? 'sebastian' : 'ciel');
      break;
    case 'household':
      if (root === 'profile') {
        if (['like','gift','intro','scene'].includes(b)) return a;
        if (b === 'topics') return e === 0 ? 'finnian' : a;
        if (b === 'favors' && [1,4].includes(d)) return a;
      }
      if (root === 'TUTORIAL_FAVOR' && [1,4].includes(c)) return a;
      if (['workReminder','workDialogue'].includes(root)) return 'sebastian';
      if (root === 'act' && a === 'lines') return 'finnian';
      break;
    case 'together': if (root === 'TOGETHER' && c === 1) return a; break;
    case 'after': if (root === 'royalScene' && p.includes('lines')) return 'sebastian'; break;
    case 'business': if (root === 'REPORT' || root === 'STAGE_TALK') return 'ciel'; break;
    case 'more':
      if (root === 'INCIDENTS' && b === 4) return ctx.incident;
      if (root === 'chooseFocus' && p.includes('lines')) return 'ciel';
      break;
    case 'intros':
      if (root === 'play' && p.includes('lines') && last === 'text') return 'sebastian';
      break;
    case 'depth': if (root === 'LUCK') return 'tanaka'; break;
    case 'tutorial':
      if (root === 'NIGHT_LINE' || root === 'lessons') return ({tools:'bard',fishing:'tanaka',ranch:'snake'})[a] || 'sebastian';
      break;
    case 'model': if (root === 'claimQuest' && a === 'events' && c>0) return ctx.author; break;
    case 'game':
      if (root === 'boxScenes' && b === 2) return ctx.box;
      if (root === 'claimLines') return 'sebastian';
      break;
  }
  if (p.includes('lines') && ctx.npc) return ctx.npc;
}
const value = n => n?.name ?? n?.value;
function readSource(file, src, emit) {
  const ast = acorn.parse(src, {ecmaVersion:'latest',locations:true});
  function walk(n, p=[], ctx={}) {
    if (!n?.type) return;
    const child = (node,key,patch) => walk(node, [...p,key], patch ? {...ctx,...patch} : ctx);
    switch (n.type) {
      case 'VariableDeclarator': return child(n.init, value(n.id));
      case 'FunctionDeclaration': return child(n.body, value(n.id));
      case 'AssignmentExpression': {
        const group = value(n.left.object);
        if (direct[file]?.split(' ').includes(group)) return walk(n.right,[group,value(n.left.property)],ctx);
        return child(n.right,value(n.left.property)||value(n.left));
      }
      case 'IfStatement':
        if (n.test.left?.name==='id' && cast.has(value(n.test.right))) {
          walk(n.consequent,p,{...ctx,helper:value(n.test.right)});
          return walk(n.alternate,p,ctx);
        }
        break;
      case 'ConditionalExpression':
        if (file==='npc-life' && p[0]==='play' && n.test.left?.name==='speaker' && value(n.test.right)==='grey') {
          walk(n.consequent,p,{...ctx,explicit:'grey'});
          return walk(n.alternate,p,{...ctx,explicit:'phipps'});
        }
        if (file==='festivals' && p[1]==='mix' && n.test.name==='okAll') {
          walk(n.consequent,p,{...ctx,explicit:'bard'});
          return walk(n.alternate,p,{...ctx,explicit:'bard'});
        }
        if (n.test.name==='meal' && file==='household') {
          walk(n.consequent,p,{...ctx,helper:'bard'});
          return walk(n.alternate,p,{...ctx,helper:'meyrin'});
        }
        break;
      case 'Property': return child(n.value, value(n.key));
      case 'ObjectExpression':
        ctx = {...ctx};
        for (const prop of n.properties) {
          const k = value(prop.key);
          if (['speaker','host','who','from','npc','sceneTitle'].includes(k) && prop.value?.type==='Literal') ctx[k]=prop.value.value;
        }
        if (names[ctx.speaker]) ctx.speaker=names[ctx.speaker];
        if (ctx.speaker && cast.has(ctx.speaker)) ctx.explicit = ctx.speaker;
        break;
      case 'ArrayExpression': {
        const [one,two,three,four] = n.elements.map(value);
        if (names[one]) ctx={...ctx,author:names[one]};
        if (two==='seb' || value(n.elements[1]?.property)==='player') ctx={...ctx,actor:two==='seb'?'sebastian':'finnian'};
        if (cast.has(one)) ctx = {...ctx,pair:one};
        if (cast.has(two)) ctx = {...ctx,box:two};
        if (cast.has(three)) ctx = {...ctx,incident:three};
        if (cast.has(four)) ctx = {...ctx,recipe:four};
        return n.elements.forEach((a,i)=>child(a,i));
      }
      case 'CallExpression': {
        walk(n.callee,p,ctx);
        const k = value(n.callee.property)||value(n.callee);
        if (k==='push' && value(n.callee.object?.object?.object)==='RAIN_TIME') ctx={...ctx,rain:value(n.callee.object.object.property)};
        let id;
        if (file==='tale') id=tags[k];
        if (file==='intros' && k==='me') id='finnian';
        n.arguments.forEach((a,i)=>{
          const who = i===1 && ['said','L','showDialogue'].includes(k) ? value(n.arguments[0]) : id;
          const actor=names[who]||who;
          child(a,k+':'+i,cast.has(actor)?{explicit:actor}:null);
        });
        return;
      }
      case 'BinaryExpression':
        if (n.operator==='+' && (p[0]==='lessons' || n.left.name==='P' || n.left.value==='피니안|' || (file==='game' && ctx.explicit))) {
          // 조작 안내의 PC·터치 분기를 문장 단위로 각각 복원한다.
          function combine(v,i) {
            if (v.type==='BinaryExpression' && v.operator==='+') return combine(v.left,i)+combine(v.right,i);
            if (v.type==='Literal') return v.value;
            if (v.name==='P') return '피니안|';
            if (v.callee?.name==='control') return combine(v.arguments[i],i);
            return '□';
          }
          for (const t of new Set([combine(n,0),combine(n,1)])) walk({type:'Literal',value:t,loc:n.loc},p,ctx);
          return;
        }
        break;
      case 'Literal': case 'TemplateLiteral': {
        let t=n.type==='Literal'?n.value:n.quasis.map(q=>q.value.cooked).join('□');
        if (typeof t==='string' && /[가-힣]/.test(t)) {
          let id=speaker(file,p,ctx);
          const tag=/^([a-z]+|[가-힣]+)\|(.+)$/s.exec(t);
          if (tag && (names[tag[1]]||cast.has(tag[1]))) {id=names[tag[1]]||tag[1];t=tag[2];}
          if (id) id=names[id]||id;
          emit({file,line:n.loc.start.line,id,t,p});
        }
        if (n.type==='Literal') return;
        break;
      }
    }
    for (const v of Object.values(n)) {
      if (Array.isArray(v)) for (const sub of v) walk(sub,p,ctx);
      else if (v?.type) walk(v,p,ctx);
    }
  }
  walk(ast);
}
function collect(root=path.join(__dirname,'..')) {
  const rows=[];
  for (const f of fs.readdirSync(root).filter(f=>f.endsWith('.js')).sort()) {
    const src=fs.readFileSync(path.join(root,f),'utf8');
    if (/[가-힣]/.test(src)) readSource(f.slice(0,-3),src,row=>rows.push(row));
  }
  return rows;
}
module.exports={names,collect,readSource};
