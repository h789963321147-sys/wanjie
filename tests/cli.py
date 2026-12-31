import os;os.environ['WJ_DEV']='1'
#!/usr/bin/env python3
"""在終端機裡玩：python3 tests/cli.py 埠號 指令
start            開一局（自己的瀏覽器、自己的存檔）
（不給指令）      看現在這一頁：文字和編好號的按鈕
數字             按那個按鈕，再把新的一頁印出來
人物／功法／勢力／紀事／說明   打開簿子看，看完自動關上
去 山門名字       點地圖上的山門（要在每年抽籤那一頁）
找 人名          打開那個人的頁面，列出能做的事；接著用「做 數字」
圖 檔名.png      截一張圖
stop             關掉"""
import os, shutil, subprocess, sys, time
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT);sys.dont_write_bytecode=True
from playwright.sync_api import sync_playwright
P=int(sys.argv[1]);C=sys.argv[2:];D=f'/tmp/cli{P}'
EX="window.T_={get S(){return S},visit,person,home,OPT};\n"
SHOW="""()=>{const v=b=>!b.disabled&&b.offsetParent!==null,d=document.querySelector('#dlg'),t=d.open?d:document.querySelector('#talk'),f=document.body.classList.contains('front');const T=f?document.querySelector('#title'):t;
 const lots=[...T.querySelectorAll('button')].filter(v);let s=T.innerText.replace(/\\n{3,}/g,'\\n\\n');const h=document.querySelector('#hud');return (f?'':'〔'+(h.innerText||'').replace(/\\s+/g,' ')+'〕\\n')+s+'\\n\\n--- 按鈕 ---\\n'+lots.map((b,i)=>(i+1)+'. '+b.innerText.replace(/\\s+/g,' ').slice(0,120)).join('\\n')}"""
def page(p): b=p.chromium.connect_over_cdp(f'http://127.0.0.1:{P}');return b.contexts[0].pages[0]
if C[:1]==['start']:
    import build
    shutil.rmtree(D,ignore_errors=True);os.makedirs(D);open(D+'/t.html','w',encoding='utf8').write(build.page('web',EX));os.symlink(ROOT+'/art',D+'/art')
    subprocess.Popen([shutil.which('google-chrome') or shutil.which('chromium'),'--headless=new','--no-sandbox','--allow-file-access-from-files',f'--remote-debugging-port={P}',f'--user-data-dir={D}/u','--window-size=1280,860','--lang=zh-TW','--force-prefers-reduced-motion','--disable-background-networking','--no-first-run','file://'+D+'/t.html'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
    for _ in range(40):
        time.sleep(.5)
        try:
            with sync_playwright() as p: q=page(p);q.wait_for_function('()=>window.T_');q.evaluate('()=>{T_.OPT.all=1}');print(q.evaluate(SHOW))
            break
        except Exception as e: err=e
    else: print('開不起來',err)
    sys.exit()
with sync_playwright() as p:
    q=page(p);c=C[0] if C else ''
    if c=='stop': q.context.browser.close();subprocess.run(['pkill','-f',f'remote-debugging-port={P}']);sys.exit()
    if c.isdigit():
        r=q.evaluate("""n=>{const v=b=>!b.disabled&&b.offsetParent!==null,d=document.querySelector('#dlg'),f=document.body.classList.contains('front'),T=f?document.querySelector('#title'):d.open?d:document.querySelector('#talk');const b=[...T.querySelectorAll('button')].filter(v)[n-1];if(!b)return 0;b.click();return 1}""",int(c))
        if not r: print('沒有這個按鈕')
        last=''
        for _ in range(14):
            q.wait_for_timeout(350);n=q.evaluate("()=>document.querySelector('#talk').innerText.length+':'+document.querySelectorAll('#talk button:not([disabled])').length")
            if n==last and not n.endswith(':0'): break
            last=n
    elif c in('人物','功法','勢力','紀事','說明'):
        q.evaluate("c=>[...document.querySelectorAll('#menu button')].find(b=>b.textContent===c).click()",c);q.wait_for_timeout(200);print(q.evaluate("()=>{const d=document.querySelector('#dlg'),t=d.innerText;d.close();return t}")[:9000]);sys.exit()
    elif c=='去': print(q.evaluate("n=>{const s=T_.S.w.s.find(s=>s.n===n);if(!s)return '沒有這座山門';T_.visit(s.id,1);return ''}",C[1]));q.wait_for_timeout(200)
    elif c=='找': print(q.evaluate("n=>{const s=Object.values(T_.S.w.n).find(s=>s.n===n);if(!s)return '沒有這個人';T_.person(s.id);return ''}",C[1]));q.wait_for_timeout(200)
    elif c=='圖': q.screenshot(path=C[1]);print('好了');sys.exit()
    print(q.evaluate(SHOW))
