#!/usr/bin/env python3
"""讓瀏覽器自動活很多輩子抓錯：python3 tests/play.py [輩子數] [Chrome]"""
import os, shutil, sys, tempfile, json
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT);sys.dont_write_bytecode=True
import build
N=int((sys.argv[1:] or ['12'])[0])
EXTRA="window.T_={get S(){return S},get M(){return META},set manual(v){manual=v},ST,Snd,OPT,home,visit,person,bookP,bookA,bookO,bookL,bookG,bookI,genWorld,worldStep,autoWars,people,castNews,tops,landOf,CAST,EVS,DUT,MAIN,land,capOf};\n"
SIM="""async(N)=>{const o={err:[],lives:[],ev:{},duty:{},main:{},war:0,steps:0,cast:{},seen:{}};T_.manual=1;T_.OPT.all=1;const R=()=>Math.random(),pk=l=>l[Math.random()*l.length|0],w=ms=>new Promise(r=>setTimeout(r,ms));const t=()=>document.querySelector('#talk');
 const bad=()=>{const x=t().textContent+document.querySelector('#hud').textContent;if(/undefined|NaN|\\[object|\\{[^}]{1,6}\\}|null/.test(x))o.err.push(x.slice(0,300))};
 let idle=0,last='';document.querySelector('#go').click();
 for(let i=0;i<60000&&o.lives.length<N;i++){o.steps++;if(o.err.length>4)break;await w(0);bad();const vis=b=>!b.disabled&&b.offsetParent!==null,qa=s=>[...t().querySelectorAll(s)].filter(vis);const S=T_.S,m=S.me;let l;
  const sig=t().textContent.length+t().querySelector('h2')?.textContent;if(sig===last){idle++}else{idle=0;last=sig}if(idle>400){o.err.push('卡住：'+t().textContent.slice(0,300));break}
  if((l=qa('.go')).length){l[0].click();continue}
  if(t().querySelector('#born')){pk(qa('[data-g=sx] button')).click();pk(qa('[data-g=lk] button')).click();t().querySelector('#born').click();continue}
  if(t().querySelector('.stone')&&(l=qa('.acts .b')).length){if(!m){o.err.push('投胎後沒有換頁');break}const g=T_.M.graves.at(-1);o.lives.push([g.rl,S.w.year-m.b,m.tn,m.pos,m.arts.length,m.cause,m.wars||0,Object.keys(m.fl).length,m.md.filter(x=>x.length===3).at(-1)||'',m.fd.join('+'),Object.values(m.arc).join('')]);(R()<.6?l[0]:l.at(-2)).click();await w(5);continue}
  if((l=qa('.lot')).length){for(const x of S.lots){const k=x.k==='duty'?'duty':x.k==='cast'?'cast':'ev';if(k==='ev')o.ev[x.e]=(o.ev[x.e]||0)+1;}
   if(m.tn>70){m.inj=9;}if(m.tn>30&&R()<.004)S.w.kp=100;
   const brk=t().querySelector('#brk');if(brk){brk.click();await w(5);continue}
   if(R()<.05){T_.bookP();T_.bookA();T_.bookO();T_.bookL();T_.bookG();T_.bookI();const d=document.querySelector('#dlg');if(/undefined|NaN|\\[object|\\{[^}]{1,6}\\}/.test(d.textContent))o.err.push('簿 '+d.textContent.match(/.{0,60}(undefined|NaN|\\[object|\\{[^}]{1,6}\\}).{0,60}/)[0]);d.close()}
   if(R()<.12||(m.qi>=100&&R()<.6)){const c=S.w.s.filter(s=>s.c===m.main&&!m.arts.some(a=>a.r===s.r&&a.c===s.c)),s=pk(c.length&&R()<.8?c:S.w.s);T_.visit(s.id);bad();const a=qa('[data-a]');if(a.length){pk(a).click();await w(5);continue}t().querySelector('#bk').click();continue}
   if(R()<.1){const ids=Object.keys(m.rel);if(ids.length){T_.person(+pk(ids));const d=document.querySelector('#dlg');if(/undefined|NaN|\\[object|\\{[^}]{1,6}\\}/.test(d.textContent))o.err.push('人 '+d.textContent.slice(0,200));const a=[...d.querySelectorAll('[data-a]')].filter(b=>!b.disabled);if(a.length){pk(a).click();await w(5);continue}d.close()}}
   if(R()<.06){t().querySelector('#sit').click();await w(5);continue}const h=t().querySelector('h2').textContent;pk(l).click();await w(5);continue}
  if((l=qa('.b')).length){if(/對/.test(t().querySelector('h2')?.textContent||'')&&/往下/.test(l[0].textContent))o.war++;const h=t().querySelector('h2')?.textContent;o.seen[h]=(o.seen[h]||0)+1;pk(l).click();await w(2);continue}
 }o.size=JSON.stringify(T_.S.w).length;o.kp=T_.S.w.kp;return o}"""
E=[]
tmp=tempfile.mkdtemp();open(tmp+'/t.html','w',encoding='utf8').write(build.page('web',EXTRA));os.symlink(ROOT+'/art',tmp+'/art')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=(sys.argv[2:] or [shutil.which('google-chrome') or shutil.which('chromium')])[0],args=['--no-sandbox','--allow-file-access-from-files'])
    c=b.new_context(locale='zh-TW',reduced_motion='reduce',viewport={'width':900,'height':700});q=c.new_page();q.on('pageerror',lambda e:E.append(str(e)+' '+(e.stack or '')[:300]));q.on('console',lambda m:m.type=='error' and E.append(m.text))
    q.goto('file://'+tmp+'/t.html');q.wait_for_timeout(900);q.set_default_timeout(600000)
    r=q.evaluate(SIM,N);b.close()
print('輩子',len(r['lives']),'步',r['steps'],'仗',r['war'],'存檔',r['size'],'劫運',r['kp']);[print(x) for x in r['lives'][:40]]
print('事件抽到',len(r['ev']));print('錯誤',E[:6],r['err'][:4]);json.dump(r,open('/tmp/play.json','w'),ensure_ascii=False)
sys.exit(bool(E or r['err']))
