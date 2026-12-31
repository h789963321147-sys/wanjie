# 取出用得到的字：python3 tools/font.py NotoSerifTC.ttf 霞鶩文楷TC.ttf（需要 fonttools、brotli、opencc-python-reimplemented）
import sys, re, os, subprocess, opencc, tempfile, glob
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
src = [os.path.abspath(p) for p in sys.argv[1:3]]; os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
rd = lambda f: open(f, encoding='utf8').read()
SRC = ['src/' + f for f in ('page.html', 'rank.js', 'west.js', 'names.js', 'core.js', 'map.js', 'act.js', 'game.js')] + sorted(glob.glob('new/*.js'))
t = ''.join(rd(f) for f in SRC); cs = opencc.OpenCC('t2s'); H = lambda s: set(re.findall(r'[\u3400-\u9fff]', s)); han = sorted(H(t) | set('紫蓮樺'))
m = [(c, cs.convert(c)) for c in han if cs.convert(c) != c and len(cs.convert(c)) == 1] + [('著', '着')]
open('src/zh.js', 'w', encoding='utf8').write("// 簡體對照\nconst ZH=['%s','%s'];\n" % (''.join(a for a, _ in m), ''.join(b for _, b in m)))
P = '，。、；：？！「」『』《》〈〉（）…—／・．·＋－　▼0123456789０１２３４５６７８９'; simp = lambda s: s | {b for a, b in m if a in s}
body = simp(set(re.sub(r'[\x00-\x1f]', '', t)) | set('紫蓮樺' + P))
# 粗體只用在標題、名字、招式，不必放全部的字
fld = ' '.join(re.findall(r"\b(?:n|t|q|pa|mv|tease|seat)\s*:\s*[\"']([^\"']{1,24})[\"']", t)) + ' '.join(re.findall(r"rank:\s*\[([^\]]*)\]", t))
head = simp(H(fld) | H(''.join(rd('src/' + f) for f in ('rank.js', 'west.js', 'names.js', 'core.js', 'act.js', 'game.js', 'page.html'))) | set('紫蓮樺') | set(P) | set('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+-./% '))
tmp = tempfile.mkdtemp(); f = TTFont(src[0]); instancer.instantiateVariableFont(f, {'wght': 800}, inplace=True) if 'fvar' in f else 0; f.save(tmp + '/nz.ttf')
for s, o, ch in ((tmp + '/nz.ttf', 'nz', head), (src[1], 'wk', body)):
    open(tmp + '/c.txt', 'w', encoding='utf8').write(''.join(sorted(ch))); subprocess.run(['pyftsubset', s, '--text-file=' + tmp + '/c.txt', '--flavor=woff2', f'--output-file=src/{o}.woff2'], check=True); print(o, len(ch), '字', os.path.getsize(f'src/{o}.woff2') // 1024, 'KB')
