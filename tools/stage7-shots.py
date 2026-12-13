"""7단계 화면 검증: 실제 브라우저로 낮·밤·비·겨울, 가로등·실내 조명, 탑뷰·원근, 데스크톱·휴대폰 배치를 찍고
성능(프레임 시간, JS 힙)을 잰다. 로컬 서버(python3 -m http.server 8000, 저장소 폴더)가 떠 있어야 한다.
사용: python3 tools/stage7-shots.py 출력폴더"""
import sys, json, os
from playwright.sync_api import sync_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/stage7'
os.makedirs(OUT, exist_ok=True)
SETUP = """(cfg)=>{localStorage.clear();const F=window.FarmModel,G=window.GardenContent;const s=F.newGame();s.flags.introSeen=true;
Object.assign(s.quests,{prepare:true,firstHarvest:true});s.flags.firstForestSeen=true;F.normalize(s);G.ensure(s);
let d=cfg.season?1:cfg.day||12;if(cfg.season!=null)while(F.getSeason({day:d}).index!==cfg.season)d++;s.day=d+(cfg.season!=null?5:0);
s.minutes=cfg.min||600;s.weather=cfg.weather||'sunny';s.mapId=cfg.map||'garden';if(cfg.x){s.player.x=cfg.x*48;s.player.y=cfg.y*48}
s.activeSlot=3;return F.saveSlot(s,1);}"""
SCENES = [
  ('01-day', {}), ('02-evening-lamps', {'min': 1150}), ('03-night-lamps', {'min': 1320}),
  ('04-rain', {'weather': 'rain'}), ('05-winter', {'season': 3}), ('06-winter-night', {'season': 3, 'min': 1300}),
  ('07-hall-night-indoor', {'map': 'hall', 'min': 1290, 'x': 20, 'y': 14}), ('08-forecourt-night', {'map': 'forecourt', 'min': 1300}),
]
def boot(pg, cfg):
  pg.goto('http://localhost:8000/'); pg.evaluate(SETUP, cfg); pg.reload(); pg.wait_for_timeout(900)
  pg.click('#continueBtn'); pg.wait_for_timeout(250); pg.click("[data-slot-load='1']"); pg.wait_for_timeout(250)
  if pg.locator("[data-command='confirm-slot']").count(): pg.click("[data-command='confirm-slot']")
  pg.wait_for_timeout(1500)
  for _ in range(4):
    if pg.evaluate("!document.getElementById('dialogue').classList.contains('hidden')"): pg.click('#dialogueNext'); pg.wait_for_timeout(200)
    if pg.evaluate("!document.getElementById('modal').classList.contains('hidden')"): pg.click('#closeModal'); pg.wait_for_timeout(200)
report = {'errors': [], 'shots': []}
with sync_playwright() as p:
  b = p.chromium.launch(args=['--enable-precise-memory-info'])
  pg = b.new_page(viewport={'width': 1280, 'height': 720})
  pg.on('pageerror', lambda e: report['errors'].append(str(e)))
  for name, cfg in SCENES:
    boot(pg, cfg); pg.screenshot(path=f'{OUT}/{name}.png'); report['shots'].append(name)
  # 탑뷰 ↔ 원근(F8)
  boot(pg, {}); pg.screenshot(path=f'{OUT}/09-view-a.png'); pg.keyboard.press('F8'); pg.wait_for_timeout(900); pg.screenshot(path=f'{OUT}/10-view-b.png'); pg.keyboard.press('F8')
  # 성능: 5초 동안 프레임 간격과 힙
  perf = pg.evaluate("""()=>new Promise(r=>{const t=[];let last=performance.now();const h0=performance.memory?.usedJSHeapSize||0;
    function f(n){t.push(n-last);last=n;if(t.length<300)requestAnimationFrame(f);else{t.sort((a,b)=>a-b);r({frames:t.length,median:t[150],p95:t[285],heapMB:(performance.memory?.usedJSHeapSize||0)/1048576,heap0MB:h0/1048576})}}requestAnimationFrame(f)})""")
  report['perf_desktop'] = perf
  # 지도 14곳을 오가며 힙이 계속 불어나지 않는지
  heaps = []
  for i in range(3):
    for m in ['garden', 'hall', 'hall2', 'woods', 'forecourt', 'grandHall']:
      pg.evaluate(f"()=>{{const s=GardenScene.state();if(FarmModel.MAPS['{m}']){{s.mapId='{m}';}}}}"); pg.wait_for_timeout(250)
    heaps.append(round(pg.evaluate("performance.memory?.usedJSHeapSize||0") / 1048576, 1))
  report['heap_after_rounds_MB'] = heaps
  # 휴대폰 가로·세로
  for nm, vp in [('11-phone-landscape', {'width': 844, 'height': 390}), ('12-phone-portrait', {'width': 390, 'height': 844}), ('13-tablet', {'width': 1024, 'height': 768})]:
    c = b.new_context(viewport=vp, is_mobile=nm != '13-tablet', has_touch=True, device_scale_factor=2); q = c.new_page()
    q.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#rotateAsk{display:none!important}';document.head.appendChild(s)})")
    q.on('pageerror', lambda e: report['errors'].append(str(e)))
    boot(q, {}); q.screenshot(path=f'{OUT}/{nm}.png')
    report[nm + '_hscroll'] = q.evaluate("document.documentElement.scrollWidth>innerWidth")
    c.close()
  b.close()
json.dump(report, open(f'{OUT}/report.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(report, ensure_ascii=False))
