#!/usr/bin/env python3
"""不開瀏覽器，直接跑天下幾百年，看勢力會不會被吃光：python3 tests/world.py"""
import os, sys, subprocess, contextlib, io
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,ROOT);sys.dont_write_bytecode=True
import build
with contextlib.redirect_stdout(io.StringIO()): js=''.join(build.rd(f+'.js')+'\n' for f in build.BASE)+build.content()+build.rd('src/core.js')
js+='''
const sub=(s,p,x)=>fill(s,{人:p?p.n:'那人',其:p?ta(p):'他',我:'某',他:'他',國:'某國',敵:'某敵',鄰:'鄰',地:'某地',派:'某派',年:'某年',...x});
const rows=[];for(let i=0;i<24;i++){const W=genWorld(i*7919+3,1);const r=[W.s.length,W.o.length];S={me:null,w:W};for(const T of[50,150,300,600]){while(W.year-W.b0<T){W.year+=2;worldStep(W);autoWars(W);castNews(W);if(W.year%10<2)people(W,10)}const n=c=>tops(W,c).map(o=>landOf(W,o).length).sort((a,b)=>b-a);r.push(`${T}年:東${n('e').join('/')} 西${n('w').join('/')} 劫${W.kp.toFixed(0)} 仗${W.wars.length} 痕${W.scars.length}`)}r.push('人'+Object.values(W.n).filter(p=>p.cast&&!p.d).length);rows.push(r)}
rows.slice(0,8).forEach(r=>console.log(r.join('\\n   ')));
const L=genWorld(5,1);S={me:null,w:L};for(let i=0;i<40;i++){L.year+=2;worldStep(L);autoWars(L);castNews(L)}console.log(L.log.slice(-25).map(l=>l.y+' '+l.t).join('\\n'));
'''
open('/tmp/world.js','w',encoding='utf8').write(js);sys.exit(subprocess.run(['node','/tmp/world.js']).returncode)
