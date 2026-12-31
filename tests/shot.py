#!/usr/bin/env python3
"""跳到某一幕截圖：python3 tests/shot.py 輸出.png 寬 高 'JS'
JS 裡可用 T_.go(cv) 開一局，T_.S、T_.scene、T_.war…；等 T_.done 為真才截"""
import os;os.environ['WJ_DEV']='1'
import shutil, sys, tempfile
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT);sys.dont_write_bytecode=True
import build
EX="""window.T_={get S(){return S},get M(){return META},OPT,home,scene,war,fateStart,doom,lastDay,lost,moved,cutPage,castP,arcNext,mkNpc,bond,startWar,nbrs,org,enter,learn,flow,tell,mkCtx,Q,MAINM,FATM,CASTM,EVM,LAST,LOSS,ECHO,ST,place,rootOf,
go(cv,rl=0){document.body.classList.remove('front');make();const b=BIRTH.filter(b=>b.civ===cv)[0],m=newMe({n:cv==='w'?'艾文．石橋':'沈小滿',sx:'m',lk:'a',av:cv==='w'?avId('M41'):avId('M14'),cv,bt:b.id});const s=doors()[0];enter(s);learn(s.c,s.r,s.g);m.rl=rl;m.tn=20;S.w.year+=20+rl*30;Map_.me=m.loc;return m},
all(n){const o=[];return(async()=>{for(let i=0;i<n;i++){const g=[...document.querySelectorAll('#talk .go')].at(-1);if(g){g.click()}await new Promise(r=>setTimeout(r,60))}})()}};
"""
out,w,h,js=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
tmp=tempfile.mkdtemp();open(tmp+'/t.html','w',encoding='utf8').write(build.page('web',EX));os.symlink(ROOT+'/art',tmp+'/art')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    q=b.new_context(locale='zh-TW',viewport={'width':w,'height':h},device_scale_factor=1).new_page();q.on('pageerror',lambda e:print('錯',str(e)[:300]))
    q.goto('file://'+tmp+'/t.html');q.wait_for_timeout(700);q.evaluate("()=>{T_.OPT.all=1}")
    r=q.evaluate('async()=>{'+js+'}');q.wait_for_timeout(1500);q.screenshot(path=out);print(r or '');b.close()
