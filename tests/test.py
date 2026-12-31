#!/usr/bin/env python3
"""讓瀏覽器自動活很多輩子，抓錯。需要 playwright 和 Chrome：python3 tests/test.py [Chrome 的路徑]"""
import json, os, shutil, sys, tempfile
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT); sys.dont_write_bytecode = True
import build
EXTRA = "window.T_={get S(){return S},get M(){return META},set M(v){META=v},roll,year,trial,door,die,visit,person,make,land,capOf,bookP,bookA,bookL,bookG,YAN,EVENTS,genWorld,worldStep,people,CANON,topOf,chainOf};\n"
SIM="""async(seed)=>{const o={err:[],lives:[],ends:0,cat:{},clues:0,ev:{},doom:0};const t=()=>document.querySelector('#talk'),txt=()=>t().textContent;const R=()=>Math.random();
 const bad=()=>{const x=txt();if(/undefined|NaN|\\[object|\\{[^}]{1,6}\\}|null/.test(x))o.err.push(x.slice(0,260))};
 T_.M=Object.assign(T_.M,{no:1,lives:0,graves:[],cl:[],law:[],free:0,yan:0,best:0,ends:0});T_.make();T_.land();
 for(let i=0;i<14000&&o.lives.length<40;i++){bad();if(o.err.length>3)break;const q=s=>t().querySelector(s),qa=s=>[...t().querySelectorAll(s)].filter(b=>!b.disabled),pk=l=>l[Math.random()*l.length|0];const S=T_.S,m=S.me;let b;
  if(b=q('#ok')){b.click();continue}if(qa('[data-o]').length){pk(qa('[data-o]')).click();continue}if(qa('[data-b]').length){pk(qa('[data-b]')).click();continue}
  if(q('#bo')){q('#nm').value='試試';q('[data-g=sx] [data-v='+pk(['m','f','u'])+']').click();q('[data-g=lk] [data-v='+pk(['m','f','a','n'])+']').click();q('#bo').click();continue}if(b=q('#s')){b.click();continue}
  if(q('#ag')||q('#nw')){const g=T_.M.graves[T_.M.graves.length-1];o.lives.push([g.rl,S.w.year-(m?m.b:0),m?m.tn:0,m?m.arts.length:0,m&&m.end?'doom':(m&&m.cause||'').slice(0,18)]);(q('#ag')&&R()<.6?q('#ag'):q('#nw')||q('#ag')).click();continue}
  if(q('#e1')){o.ends++;if(qa('[data-q]').length&&R()<.7){pk(qa('[data-q]')).click();continue}(q('#e3')||(R()<.3&&q('#e2'))||q('#e1')).click();continue}
  if(b=q('#dn')||q('#nx')){b.click();continue}if(qa('[data-k]').length){pk(qa('[data-k]')).click();continue}if(qa('[data-m]').length){pk(qa('[data-m]').slice(0,Math.max(1,qa('[data-m]').length-2))).click();continue}
  if(q('#k')){q('#k').click();continue}
  if(qa('[data-l]').length){if(b=q('#brk')){b.click();continue}
    const cap=T_.capOf(m),need=!m.arts.length||(m.qi>=100&&m.rl>=cap)||(m.rl>=1&&R()<.12);if(need){const W=S.w;let c=m.main>=0?W.s.filter(s=>s.c===m.main&&!m.arts.some(a=>a.c===s.c&&a.r===s.r)):W.s.filter(s=>!s.d);const s=pk(c.length?c:W.s);T_.visit(s.id);bad();const l=qa('[data-a]');if(l.length){const pr=l.slice(0,-1).length?l.slice(0,-1):l;pk(pr).click();continue}q('#bk').click();}
    if(R()<.08){const ids=Object.keys(m.rel);if(ids.length){T_.person(+pk(ids));bad();const l=qa('[data-a]');if(l.length){pk(l).click();continue}q('#bk').click()}}
    if(R()<.06&&q('#fnd')){q('#fnd').click();continue}if(R()<.1){q('#sit').click();continue}if(R()<.03){T_.bookP();T_.bookA();T_.bookL();T_.bookG();const d=document.querySelector('#dlg');if(/undefined|NaN|\\[object/.test(d.textContent))o.err.push('簿 '+d.textContent.slice(0,200));d.close()}
    S.lots.forEach(l=>o.ev[l.e]=(o.ev[l.e]||0)+1);const yb=t().querySelector('.blank');(yb||pk(qa('[data-l]'))).click();continue}
  if(qa('[data-c]').length){const l=qa('[data-c]'),sc=b=>/很穩/.test(b.textContent)?4:/多半/.test(b.textContent)?3:/一半/.test(b.textContent)?2:/懸|找死/.test(b.textContent)?.4:2.5;l.sort((a,b)=>sc(b)-sc(a)+R()*2-1);l[0].click();continue}
  o.err.push('卡住 '+txt().slice(0,200));break}
 o.clues=T_.M.cl.length;o.M=T_.M;o.size=JSON.stringify(T_.S.w).length;return o}"""
bad = []
def ok(n, g, note=''): print('通過' if g else '失敗', n, note); g or bad.append(n)
tmp = tempfile.mkdtemp(); open(tmp + '/t.html', 'w', encoding='utf8').write(build.page(False, EXTRA)); url = 'file://' + ROOT + '/docs/index.html'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=(sys.argv[1:] or [shutil.which('google-chrome') or shutil.which('chromium')])[0], args=['--no-sandbox']); E = []
    def tab(u, save=None, **k):
        c = b.new_context(**k); q = c.new_page(); q.on('pageerror', lambda e: E.append(str(e))); q.on('console', lambda m: m.type == 'error' and E.append(m.text))
        if save is not None: c.add_init_script('if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem("wanjie1",' + json.dumps(save) + ')}')
        q.goto(u); q.wait_for_timeout(700); return q
    # 開兩百次天，看數量和關係對不對
    q = tab('file://' + tmp + '/t.html', locale='zh-TW'); W = q.evaluate("""()=>{const o=[];for(let i=0;i<200;i++){const W=T_.genWorld(i*7919+3,1),k={};W.s.forEach(s=>(k[s.c]=k[s.c]||[]).push(s));o.push([W.s.length,W.o.length,W.o.filter(x=>x.k==='empire').length,Math.max(...W.s.map(s=>T_.chainOf(W,s).length)),W.s.every(s=>s.par<0||W.s[s.par].c===s.c),Object.values(k).every(l=>new Set(l.map(s=>s.r)).size===l.length&&l.length>1),new Set(W.s.map(s=>s.n)).size===W.s.length,W.rank,new Set(W.o.filter(x=>x.o>=0).map(x=>W.o[x.o].k+x.k)).size]);for(let y=0;y<60;y++){W.year+=9;T_.worldStep(W)}T_.people(W,500)}return o}""")
    ok('流派數量每次不同', len({w[0] for w in W}) > 40, f'{min(w[0] for w in W)} 到 {max(w[0] for w in W)} 家，帝國最多 {max(w[2] for w in W)} 個，最深 {max(w[3] for w in W)} 層'); ok('同源的都讀同一句，讀法不重複', all(w[4] and w[5] for w in W)); ok('名字不重複', all(w[6] for w in W)); ok('每種分等法都抽得到', len({w[7] for w in W}) > 20); ok('誰管誰沒有固定順序', max(w[8] for w in W) > 5)
    R = [q.evaluate(SIM, i) for i in range(3)]; L = [x for r in R for x in r['lives']]
    ok(f'自動活了 {len(L)} 輩子沒有錯', not E and not any(r['err'] for r in R), str((E + [e for r in R for e in r['err']])[:2])); ok('走得到最上面，也不是每次都到', 0 < sum(x[0] == 9 for x in L) < len(L) * .6, f"{sum(x[0] == 9 for x in L)} 次"); ok('暗線看得完', max(r['clues'] for r in R) == 11); ok('存檔不會太大', max(r['size'] for r in R) < 400000)
    # 真的用點的
    q = tab(url, locale='zh-TW', viewport={'width': 390, 'height': 844}); q.click('#go'); q.wait_for_timeout(400); q.click('#ok'); q.click('[data-o]:not([data-o=beast])'); q.fill('#nm', '紫蓮樺'); q.click('#bo'); q.wait_for_timeout(900); q.click('#s'); q.wait_for_timeout(900)
    ok('抽得到三支籤', len(q.query_selector_all('.lot')) == 3); ok('手機不會左右捲', q.evaluate('document.documentElement.scrollWidth') <= 390); a = q.inner_text('#hud h2'); q.reload(); q.wait_for_timeout(700); q.click('#cont'); q.wait_for_timeout(800); ok('重新整理可以接著活', q.inner_text('#hud h2') == a and len(q.query_selector_all('.lot')) == 3)
    q.click('.lot'); q.click('[data-c]'); q.wait_for_timeout(200)
    for n in ('#bp', '#ba', '#bl', '#bg', '#bi'): q.click(n); q.wait_for_timeout(80); q.click('.x')
    q = tab(url, locale='zh-CN'); ok('簡體自動切換', '降临' in q.inner_text('#go') and '说明' in q.evaluate("document.querySelector('#bi').textContent"))
    good = q.evaluate("()=>{document.querySelector('#go').click();return 1}"); X = '<img src=x onerror="window.HACK=1">'
    q = tab(url, locale='zh-TW'); q.click('#go'); q.click('#ok'); q.click('[data-o]:not([data-o=beast])'); q.click('#bo'); q.wait_for_timeout(300); q.click('#s'); q.wait_for_timeout(200); sv = json.loads(q.evaluate("localStorage.getItem('wanjie1')"))
    ev = json.loads(json.dumps(sv)); ev['me']['n'] = X; ev['w']['s'][0]['n'] = X; ev['w']['log'] = [{'y': 1, 't': X}]; ev['M']['graves'] = [{'n': X, 'e': [X], 'sg': X, 'no': 1, 'rl': 0}]; e2 = json.loads(json.dumps(sv)); e2['w']['s'] = e2['w']['s'][:5]; e3 = json.loads(json.dumps(sv)); e3['me']['arts'] = [{'c': 9999, 'r': 1}]; e4 = json.loads(json.dumps(sv)); e4['lots'] = [{'e': 'nope', 'k': 'cult', 'w': 5}]; e4['me']['rel'] = {'1': None}
    n0 = len(E)
    for s in ('{', 'null', '[]', '{"M":{"v":1}}', json.dumps(ev), json.dumps(e2), json.dumps(e3), json.dumps(e4)):
        q = tab(url, s, locale='zh-TW'); c = q.query_selector('#cont'); q.click('#cont' if c.is_visible() else '#go'); q.wait_for_timeout(400); q.click('#bl'); q.click('.x'); q.click('#bg'); ok('壞存檔不會出事', q.evaluate('window.HACK') is None and q.query_selector('img') is None and len(E) == n0, s[:20] + str(E[n0:][:1]))
    n = len(E); q.evaluate("()=>{const s=document.createElement('script');s.textContent='window.HACK=2';document.body.append(s)}"); ok('硬插的程式被擋下', q.evaluate('window.HACK') is None); del E[n:]
    ok('不准往外連線', q.evaluate("()=>fetch('https://example.com/').then(()=>1,()=>0)") == 0); del E[n:]
    ok('沒有錯誤訊息', not E, str(E[:3])); b.close()
shutil.rmtree(tmp); print('全部通過' if not bad else '有問題：' + '、'.join(bad)); sys.exit(bool(bad))
