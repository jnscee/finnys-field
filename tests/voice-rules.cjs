const fs=require('node:fs'), path=require('node:path');
const {names}=require('./voice-source.cjs');
const guide=fs.readFileSync(path.join(__dirname,'..','VOICE_GUIDE.md'),'utf8');
function rows(title) {
  const section=guide.split('### '+title+'\n')[1]?.split(/\n#{2,3} /)[0] || '';
  return section.split('\n').filter(l=>l.startsWith('|')).map(l=>l.split('|').slice(1,-1).map(x=>x.trim()));
}
const cells=rows('사용인 간 호칭');
const guestAddress=Object.fromEntries(rows('손님').slice(2).map(([name,call])=>[names[name.split('(')[0]],call]));
const cast=cells[0].slice(1);
const table=Object.fromEntries(cells.slice(2).map(([name,...row])=>[names[name],Object.fromEntries(cast.map((target,j)=>[names[target],row[j]]))]));
const snakeTail=/[?,!] 라고,? (?:(?:오스카|에밀리|워즈워스|와일드|괴테|키츠|브론테)가|단이) (?:말했어|물었어)\.$/;
const address=/(세바스찬|타나카|바르도|메이린|피니안?|스네이크)(?:[ \t]*(?:씨(?!앗)|군(?!데|요)|양(?!털|말|파|손)|님|군님|양님|씨님|형|누나|오빠|아저씨))?/g;
const quotes=/"([^"\n]+)"|“([^”]+)”|‘([^’]+)’|「([^」]+)」|『([^』]+)』|'([^'\n]+)'/g;
function check(id,raw) {
  const errors=[];
  const text=String(raw).trim().replace(/^\[[^\]]+\]\s*/,'');
  const voice=id==='journal'?'finnian':id;
  // 책·표지판·남의 말을 옮긴 부분을 같은 사람의 말로 계산하지 않는다.
  // 인용 앞뒤의 말은 별도로 검사한다. 인용 화자가 명시된 경우 그 사람의 표를 적용한다.
  function addresses(by,part) {
    // 손님은 피니를 직접 부르는 호격만 확인한다. 직업·나이에 대한 일반 언급은 그대로 둔다.
    if (guestAddress[by]) {
      const vocative=/(?:^|[\s…,!?~.])(정원사(?:\s*(?:군|소년|님|씨))?|피니안?(?:\s*(?:군|님|씨|양))?|소년(?:\s*(?:군|님|씨))?)(?=[,!?.~…]|$)/g;
      for (const hit of part.matchAll(vocative)) {
        if (hit[1]!==guestAddress[by]) errors.push(hit[1]+' → '+guestAddress[by]);
      }
    }
    if (!table[by]) return;
    for (const m of part.matchAll(address)) {
      const target=names[m[1]], expected=table[by][target];
      if (by===target) continue;
      const rest=part.slice(m.index+m[0].length);
      if (m[0]!==expected || /^\s*(씨(?!앗)|군(?!요)|양(?!털|말|손|파)|님)(?:[.!?,…\s]|$|이|은|는|가|을|를)/.test(rest))
        errors.push(m[0]+' → '+expected);
      if ((/ (군|양)$/.test(m[0]) && /^(?:는|가|를|와)(?=[요\s.,…!?]|$)/.test(rest)) ||
          (/ 씨$/.test(m[0]) && /^(?:은|을|과)(?=[요\s.,…!?]|$)/.test(rest))) errors.push(m[0]+' 뒤 조사');
    }
    if (by==='finnian' && /시엘/.test(part)) errors.push('시엘 → 도련님');
    if (by==='snake' && /도련님/.test(part)) errors.push('도련님 → 스마일');
    if (by==='bard' && /할아버지/.test(part)) errors.push('타나카 씨');
  }
  const own=text.replace(quotes,(all,...args)=>{
    const quoted=args.slice(0,6).find(Boolean);
    const before=text.slice(0,args[6]);
    const who=/(세바스찬|메이린|피니안?|바르도|스네이크|타나카)(?: (?:군|씨|양))?(?:이|가|은|는|께서|:|의 말)\s*$/.exec(before);
    // “피니 군”이라고 타나카 씨가 부르셨다. / “바르도”라고 적힌 표지판.
    const after=text.slice(args[6]+all.length);
    const source=who || /^(?:이?라고|하고|고)\s+(세바스찬|메이린|피니안?|바르도|스네이크|타나카)(?: (?:군|씨|양))?(?:이|가|은|는|께서)\s*(?:말|하|했|했어|하셨|부르|불렀|물|대답|외)/.exec(after);
    if (source) addresses(names[source[1]],quoted);
    return '◇';
  });
  addresses(voice,own);
  if (/캄파니아|침몰|서커스|잭 더 리퍼|여장|살인 사건/.test(text)) errors.push('설정');
  if (id==='tanaka' && !/^호호호/.test(own)) errors.push('호호호로 시작');
  if (id==='snake' && (!snakeTail.test(own) || /말했어\.|물었어\.|내가 하는 말/.test(own.replace(snakeTail,'')))) errors.push('뱀의 전달문');
  // 도련님께 드리는 존댓말과 축제의 명사형 감탄은 평소의 반말과 구별한다.
  if (id==='bard' && /[다냐](?=[.!?…~]|$)/.test(own.replace(/니다(?=[.!?…~]|$)|(?:대회|이)다!/g,''))) errors.push('바르도 어미');
  if (id==='meyrin' && /(?:지요|예요|세요|십시오|습니다|입니다|습니까|있어요|했어요)(?=[.!?…~]|$)/.test(own)) errors.push('메이린 어미');
  if (id==='ciel' && /오스카|에밀리|워즈워스|와일드|괴테|키츠|브론테|단이 말/.test(own)) errors.push('시엘은 뱀 이름을 모름');
  if (['sebastian','tanaka'].includes(id) && /(?:했어|네가|거야|구나|겠어|이냐|하자|한다|더라|할게|볼게|했네|있어)[.!?~]$/.test(own)) errors.push('존댓말');
  if (id==='ciel' && !/고모님|폐하|전하/.test(own) && /(?:입니다|습니다|십시오|해요|하세요|습니까)[.!?…]/.test(own)) errors.push('시엘 평소 반말');
  if (id==='nina' && /(?:거예요|잖아요|봐요|줄게요|말아요|마요|해요|예요|네요)[.!?…]/.test(own)) errors.push('니나가 정원사 소년에게 쓰는 반말');
  if (['finnian','bard'].includes(id) && /읽지는 못하지만|글을 (?:못 읽|읽을 줄 모)/.test(own)) errors.push('글을 읽는 설정');
  return errors;
}
module.exports={cast,table,guestAddress,check};
