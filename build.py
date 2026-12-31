#!/usr/bin/env python3
"""把 src/ 和 new/ 組成網頁。只需要 Python 3。
python3 build.py          → docs/index.html（圖全部塞進一個檔，下載就能玩）
python3 build.py web      → web/index.html ＋ web/art/（圖分開放，網頁開得快）"""
import base64, hashlib, os, re, shutil, sys
AUTHOR = '紫蓮樺'   # 作者名字，改這裡
rd = lambda p: open(p, encoding='utf8').read()
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
os.chdir(os.path.dirname(os.path.abspath(__file__)))
BASE = ('src/zh', 'src/rank', 'src/west', 'src/names')
CODE = ('src/core', 'src/map', 'src/stage', 'src/snd', 'src/act', 'src/game')
# 還沒寫好的內容，先用空的或 new/stub.js 頂著
DEF = {k: '[]' for k in 'CANON_E CANON_W CAST_1 CAST_2 CAST_3 FATE_1 FATE_2 EV_A EV_B EV_C DUTY COUNCIL PLOT LEAD PAX MAIN CUTS SEER TRUTH BIRTH TRIALS KALPA TALK SCAR PRE ROLE BIG CROSS FOLK MAIN_B MAIN_C MAIN_X CUTS_B CUTS_C'.split()} | {k: '{}' for k in 'ARC_A ARC_B ARC_C ARC_D LOSS ECHO'.split()} | {'LAST': 'null', 'LASTDAY': 'null'}
AV = ('p0', 'p1', 'p2', 'y0', 'y1', 'y2')
def content():
    fs = sorted(f for f in os.listdir('new') if f.endswith('.js') and f != 'stub.js'); out = []; have = set()
    for f in fs:
        t = rd('new/' + f)
        if os.environ.get('WJ_DEV') and __import__('subprocess').run(['node', '--check', 'new/' + f], capture_output=True).returncode: print('還沒寫完，跳過', f); continue
        n = set(re.findall(r'^const ([A-Z_0-9]+)\s*=', t, re.M)); d = n & have
        if d: raise SystemExit(f'{f} 重複宣告 {d}')
        have |= n; out.append(t)
    if os.path.exists('new/stub.js'):
        for m in re.finditer(r'^const ([A-Z_0-9]+)\s*=.*?(?=^const |\Z)', rd('new/stub.js'), re.M | re.S):
            if m[1] not in have: out.append(m[0]); have.add(m[1]); print('暫用', m[1], end=' ')
    miss = [k for k in DEF if k not in have]
    if miss: print('空的', ' '.join(miss))
    return '\n'.join(out) + '\n' + ''.join(f'const {k}={DEF[k]};\n' for k in miss)
def page(mode='one', extra=''):
    sc = sorted(f[:-5] for f in os.listdir('art/big') if f.endswith('.webp'))
    u = (lambda p: 'data:image/webp;base64,' + b64('art/' + p)) if mode == 'one' else (lambda p: 'art/' + p)
    art = 'const ART={scene:{' + ','.join(f'{k}:"{u("big/" + k + ".webp")}"' for k in sc) + '},av:[' + ','.join(f'"{u("av_" + k + ".webp")}"' for k in AV) + ']};\n'
    js = ''.join(rd(f + '.js') + '\n' for f in BASE) + content() + art + ''.join(rd(f + '.js') + '\n' for f in CODE) + extra
    f = lambda n, p: "@font-face{font-family:%s;src:url(%s) format('woff2');font-display:swap}" % (n, 'data:font/woff2;base64,' + b64(p))
    s = rd('src/page.html').replace('/*FONTS*/', f('Nz', 'src/nz.woff2').replace('font-family:Nz', 'font-family:Nz;font-weight:400 900') + '\n' + f('Wk', 'src/wk.woff2')).replace('/*AUTHOR*/', AUTHOR).replace('/*JS*/', js.replace('</script', '<\\/script'))
    s = s.replace('<!--LICENSE-->', '<!--\n萬劫，作者 ' + AUTHOR + '\n\n' + re.sub('-{2,}', '—', rd('LICENSE') + '\n' + rd('THIRD_PARTY.md')) + '\n-->')
    if mode != 'one': return s.replace('<!--CSP-->\n', '')
    code = s[s.rindex('<script>') + 8:s.rindex('</script>')]; h = base64.b64encode(hashlib.sha256(code.encode()).digest()).decode()
    # 只准執行上面這一段程式，不准連到任何地方
    return re.sub(r'<meta name="claude:[^>]*>\n', '', s).replace('<!--CSP-->', f'''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-{h}'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; base-uri 'none'; form-action 'none'">''')
if __name__ == '__main__':
    web = 'web' in sys.argv[1:]; d = 'web' if web else 'docs'; os.makedirs(d, exist_ok=True)
    open(d + '/index.html', 'w', encoding='utf8', newline='\n').write(page('web' if web else 'one'))
    if web:
        shutil.rmtree('web/art', ignore_errors=True); os.makedirs('web/art/big')
        for f in os.listdir('art/big'): shutil.copy('art/big/' + f, 'web/art/big/')
        for k in AV: shutil.copy(f'art/av_{k}.webp', 'web/art/')
    print('\n' + d + '/index.html', round(os.path.getsize(d + '/index.html') / 1e6, 2), 'MB')
