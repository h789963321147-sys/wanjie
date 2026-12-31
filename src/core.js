// ---------- 小工具 ----------
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const Rng=seed=>{let a=seed>>>0;const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 f.i=(a,b)=>a+Math.floor(f()*(b-a+1));f.p=x=>x[Math.floor(f()*x.length)];f.c=p=>f()<p;
 f.w=(l,w)=>{let t=0;const v=l.map((x,i)=>{const k=Math.max(0,w(x,i))||0;t+=k;return k});if(!t)return undefined;let r=f()*t;for(let i=0;i<l.length;i++)if((r-=v[i])<0)return l[i];return l[l.length-1]};
 f.sh=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(f()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};return f};
const Q=Rng((Date.now()^Math.random()*2**32)>>>0);
// 挑最久沒用過的那一句，免得同一句話老出現
const USED=new WeakMap;let useN=0;
Q.f=l=>{let m=USED.get(l);if(!m)USED.set(l,m=new Map);const t=l.map((_,i)=>m.get(i)||0),lo=Math.min(...t),c=t.map((x,i)=>i).filter(i=>t[i]===lo||(lo>0&&t[i]<=[...t].sort((a,b)=>a-b)[Math.floor(l.length/3)])),i=c[Math.floor(Q()*c.length)];m.set(i,++useN);return l[i]};
const fill=(s,o)=>s.replace(/\{([^{}]+)\}/g,(m,k)=>k in o?o[k]:m);
const NUM='〇一二三四五六七八九';
const cn=n=>{n=Math.round(n);if(n<0)return'負'+cn(-n);if(n<=10)return n===10?'十':NUM[n].replace('〇','零');if(n<20)return'十'+(n%10?NUM[n%10]:'');if(n<100)return NUM[n/10|0]+'十'+(n%10?NUM[n%10]:'');if(n<1000)return NUM[n/100|0]+'百'+(n%100?(n%100<10?'零'+NUM[n%100]:(n%100<20?'一':'')+cn(n%100)):'');if(n<10000)return NUM[n/1000|0]+'千'+(n%1000?(n%1000<100?'零':'')+cn(n%1000):'');return cn(n/10000|0)+'萬'+(n%10000?(n%10000<1000?'零':'')+cn(n%10000):'')};

// ---------- 境界、五行、八字 ----------
const REALM=['練氣','築基','金丹','元嬰','化神','煉虛','合體','大乘','渡劫','通天'],REALMW=['聽召','立誓','持燈','顯跡','立像','升座','代言','半神','終審','歸一'];
const realm=(rl,cv)=>(cv==='w'?REALMW:REALM)[clamp(rl,0,9)];
const LIFE=[80,130,240,450,850,1600,2900,4800,8000,99999];
const STEP=[[1,2],[1,3],[2,6],[4,10],[8,20],[15,35],[30,60],[50,110],[90,180],[200,400]];
const GAN='甲乙丙丁戊己庚辛壬癸',ZHI='子丑寅卯辰巳午未申酉戌亥';
const gz=y=>{y=((y%60)+60)%60;return GAN[y%10]+ZHI[y%12]},gel=g=>g>>1;
const TEN=(dm,yr)=>{const g=((yr%10)+10)%10,d=(gel(g)-gel(dm)+5)%5,same=(g&1)===(dm&1);return d*2+(same?0:1)};
// 本氣藏干：地支裡藏著的天干
const HID=[9,5,0,1,4,2,3,5,6,7,4,8];
const GODS=[
 {n:'比肩',w:{duel:2,world:1.6,cult:1.2}},{n:'劫財',w:{acc:1.6,foe:1.6,love:1.4,world:1.3}},{n:'食神',w:{lazy:2.4,feast:1.8,cult:1.2}},{n:'傷官',w:{duel:2,luck:1.4,acc:1.3,foe:1.2}},{n:'偏財',w:{luck:2.4,feast:1.6,love:1.5}},
 {n:'正財',w:{love:1.8,cult:1.8,world:1.2}},{n:'七殺',w:{foe:2.6,acc:1.8,duel:1.8}},{n:'正官',w:{world:2.4,bless:1.5,cult:1.3}},{n:'偏印',w:{cult:1.8,luck:1.6,lazy:1.4}},{n:'正印',w:{bless:2.6,cult:1.7}}];
const CAT={cult:'修練',lazy:'偷懶',acc:'意外',luck:'奇遇',bless:'眷顧',love:'情',feast:'酒肉',duel:'比武',foe:'仇家',world:'世事',cast:'人',big:'天下',duty:'差事',cross:'界外',plot:'權謀',lead:'御案',pax:'會盟'};

// ---------- 經：東西兩邊併成一本目錄 ----------
const CANON=[...CANON_E.map(c=>({...c,cv:'e'})),...CANON_W.map(c=>({...c,cv:'w'}))];
const CAST=[...CAST_1,...CAST_2,...CAST_3],CASTM=Object.fromEntries(CAST.map(c=>[c.id,c]));

const kindN=k=>KIND[k]?.n||'勢力';
const EK=['empire','sect','league'],WK=['kingdom','church','knights','academy','cities'];

// ---------- 地形：兩塊陸地，中間一條界 ----------
const MW=2400,MH=1500;
const Noise=seed=>{const p=new Uint8Array(512),r=Rng(seed);const q=r.sh(Array.from({length:256},(_,i)=>i));for(let i=0;i<512;i++)p[i]=q[i&255];const v=new Float32Array(256);for(let i=0;i<256;i++)v[i]=r();
 const n=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);let u=x-X,w=y-Y;u=u*u*(3-2*u);w=w*w*(3-2*w);const h=(a,b)=>v[p[(p[a&255]+b)&255]];const a=h(X,Y),b=h(X+1,Y),c=h(X,Y+1),d=h(X+1,Y+1);return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w};
 n.f=(x,y,o=4)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=n(x,y)*a;t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return s/t};return n};
const Terrain=seed=>{const n=Noise(seed^0x51ed),r=Rng(seed^0x77),fx0=r.i(860,1010);
 const front=y=>fx0+(n.f(y/260+3,9,3)-.5)*420;
 const bl=[...Array.from({length:r.i(2,3)},()=>[r.i(330,fx0-230),r.i(300,MH-300),r.i(380,620)]),...Array.from({length:r.i(3,4)},()=>[r.i(fx0+330,MW-360),r.i(300,MH-300),r.i(420,760)])];
 const h=(x,y)=>{let b=0;for(const[a,c,s]of bl){const d=1-Math.hypot(x-a,(y-c)*1.25)/s;if(d>b)b=d}const e=Math.min(x,MW-x,y*1.1,(MH-y)*1.1)/170,g=Math.abs(x-front(y)),ch=clamp((n.f(y/150+70,3,2)-.38)*5,0,1);return n.f(x/330,y/330,5)*.95+Math.min(.36,b*.6)-.6+Math.min(0,(e-1)*.5)-Math.max(0,1-g/90)*.42*ch};
 return{h,n,front,land:(x,y)=>h(x,y)>0}};

// ---------- 臉：不夠用的時候才重複 ----------
const AVN=186,avId=s=>{const n=+s.slice(1)-1;return s[0]==='F'?n:s[0]==='M'?48+n:96+n};
const YQ_AV=avId('F18'),CAST_AV=new Set([...CAST.map(c=>avId(c.av)),YQ_AV]);
const WLOOK=new Set(['F02','F06','F16','F28','F31','F36','F40','F41','F43','F46','F08','F03','F27','F44','F10','F04','F38','F48','M13','M26','M40','M41','M46','M05','M03','M22','M34','M14','M19','M24','M44','M27','M30','M36','M08','M48'].map(avId));
const avSex=i=>i<48?'f':i<96?'m':((i-96)%18<9?'f':'m'),isYao=i=>i>=96;
function pickAv(W,sx,cv,yao,r=Q){const use=W.avu||(W.avu={});const ok=i=>!CAST_AV.has(i)&&avSex(i)===(sx==='m'?'m':sx==='f'?'f':avSex(i))&&(yao?isYao(i):!isYao(i)&&(cv==='w'?WLOOK.has(i):!WLOOK.has(i)||i%3===0));let l=Array.from({length:AVN},(_,i)=>i).filter(ok);if(!l.length)l=[0,48];const m=Math.min(...l.map(i=>use[i]||0));const v=r.p(l.filter(i=>(use[i]||0)===m));use[v]=(use[v]||0)+1;return v}

// ---------- 開天闢地 ----------
function genWorld(seed,no,law=[],mem=[]){const r=Rng(seed),T=Terrain(seed);
 const chaos=r.w([0,1,2],i=>[3,4,3][i]),W={v:2,seed,no,law,yan:0,yw:0,chaos,year:r.i(180,900),rank:r.i(0,RANKS.length-1),s:[],o:[],n:{},nid:1,log:[],used:{},avu:{},wars:[],scars:[],kp:law.includes('calm')?0:r.i(0,8),sv:0,ww:0,dead:[]};
 W.free=law.includes('free')?1:0;W.b0=W.year;
 for(const cv of['e','w']){const pool=CANON.map((_,i)=>i).filter(i=>CANON[i].cv===cv),want=cv==='e'?r.i(34,52):r.i(22,34),groups=[];let tot=0;
  for(const c of r.sh(pool)){if(tot>=want)break;const k=Math.min(CANON[c].rd.length,r.w([3,4,5],(_,i)=>[2,4,3][i]));groups.push([c,r.sh(CANON[c].rd.map((_,i)=>i)).slice(0,k)]);tot+=k}
  const pts=[],need=tot+7;let gap=Math.sqrt(MW*(cv==='e'?.6:.4)*MH*.5/need)*.95;
  for(let t=0;pts.length<need&&t<60000;t++){if(t%2500===2499)gap*=.9;const x=r.i(90,MW-90),y=r.i(110,MH-80),f=T.front(y);if(cv==='e'?x<f+46:x>f-46)continue;if(T.h(x,y)<.03)continue;if(pts.every(p=>Math.hypot(p[0]-x,(p[1]-y)*1.15)>gap))pts.push([x,y])}
  W.spare=[...(W.spare||[]),...pts.slice(tot).map(p=>[p[0],p[1],cv])];const NR=RANKS[W.rank].l.length,base=W.s.length;
  const slots=r.sh(groups.flatMap(([c,l])=>l.map((i,k)=>({c,r:i,k}))));
  pts.slice(0,tot).forEach((p,i)=>{const s=slots[i];if(!s)return;const pw=r.w([1,2,3,4,5,6,7,8,9],x=>10-x);W.s.push({id:base+i,n:orgName(r,'sect',W,cv),c:s.c,r:s.r,k:s.k,cv,g:clamp(Math.round((pw/9*.6+r()*.55)*(NR-1)),0,NR-1),o:-1,x:p[0],y:p[1],p:pw,m:0,b:W.year-r.i(20,170),d:0,par:-1,why:r.i(0,SPLITS.length-1),md:r.i(-1,2),pl:placeName(r,W,cv)})});
  groups.forEach(([c])=>{const l=W.s.filter(s=>s.c===c).sort((a,b)=>a.k-b.k);l.forEach((s,i)=>{if(i)s.par=l[r.i(0,i-1)].id;else{s.b-=r.i(60,300);s.g=Math.min(NR-1,s.g+1)}delete s.k})});
  carve(W,r,cv)}
 cast(W,r,mem);
 for(const s of W.s)if(!s.m||!W.n[s.m])s.m=newMaster(W,s,r).id;
 for(const o of tops(W))seat(W,o,r);
 // 開場就有恩怨
 const tp=tops(W);for(const a of tp)for(const b of nbrs(W,a).slice(0,3))if(r.c(.35+chaos*.12))grudge(W,a,b,r.i(1,4)+(a.cv!==b.cv?2:0));
 if(chaos&&r.c(.4+chaos*.2)){const a=r.p(tp),b=nbrs(W,a).filter(b=>b.cv===a.cv)[0];if(b)startWar(W,a,b,1)}
 return W}
// 把一邊的山門分給幾個大勢力，底下再疊幾層
function carve(W,r,cv){const L=W.s.filter(s=>s.cv===cv),kinds=cv==='e'?['empire','empire','sect','sect','league','league']:['kingdom','church','knights','academy','cities','league'];const more=r.i(0,cv==='e'?4:2);for(let i=0;i<more;i++)kinds.push(r.p(cv==='e'?EK:WK));
 const seeds=[];for(const k of kinds){const c=r.sh(L.filter(s=>!seeds.some(q=>q[0]===s))).slice(0,9).sort((a,b)=>Math.min(...seeds.map(q=>dist(q[0],b)),9e9)-Math.min(...seeds.map(q=>dist(q[0],a)),9e9))[0];if(c)seeds.push([c,k,k==='empire'||k==='kingdom'||k==='church'?r.i(12,20)/10:cv==='w'&&k==='league'?.55:r.i(7,14)/10])}
 const os=seeds.map(([s,k])=>{const o=mkOrg(W,r,k,-1,cv);o.cap=s.id;return o});
 for(const s of L){let b=0,m=9e9;seeds.forEach(([q,,w],i)=>{const d=dist(q,s)/w;if(d<m){m=d;b=i}});s.o=os[b].id}
 // 裡面再分：一個皇朝裡可以有聯盟，一個宗門底下可以管好幾個國
 os.forEach(o=>{const inn=L.filter(s=>s.o===o.id);if(inn.length<4)return;const small=r.c(.35),n=small?r.i(2,Math.min(6,inn.length>>1)):r.i(1,2);let left=[...inn];const sk=small?(cv==='e'?r.p(['empire','empire','league','sect']):r.p(['kingdom','kingdom','cities','knights'])):null;for(let i=0;i<n&&left.length>1;i++){const a=r.p(left),q=[...left].sort((x,y)=>dist(a,x)-dist(a,y)).slice(0,small?r.i(1,2):r.i(2,Math.max(2,inn.length>>1)));if(q.length===inn.length)q.pop();const u=mkOrg(W,r,sk||r.p((cv==='e'?EK:WK).filter(k=>k!==o.k)),o.id,cv);q.forEach(s=>s.o=u.id);u.cap=a.id;left=left.filter(s=>!q.includes(s));if(!small&&q.length>3&&r.c(.5)){const w=mkOrg(W,r,r.p(cv==='e'?EK:WK),u.id,cv),z=q.slice(0,r.i(1,2));z.forEach(s=>s.o=w.id);w.cap=z[0].id}}});
 for(const o of os){const n=W.s.filter(s=>rootOf(W,s)===o).length;o.army=clamp(Math.round(18+n*5+r.i(-8,14)),10,95);o.gold=r.i(25,75);o.mo=r.i(40,75)}}
function mkOrg(W,r,k,par,cv){const o={id:W.o.length,n:cv==='w'?orgName(r,k,W,'w',1):orgName(r,k==='sect'?'big':k,W,'e'),k,o:par,cv,ld:0,cap:-1,d:0,b:W.year-r.i(10,160),army:20,gold:40,mo:55,gr:{},tr:{},al:[]};W.o.push(o);return o}
const dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.1);
function orgName(r,k,W,cv,big){const N=cv==='w'?(big?WORG[k]||WORG.kingdom:WORG.sect):ORGNAME[k];for(let i=0;i<60;i++){let a=r.p(N.a),b=r.p(N.b);if(a.endsWith(b[0])||a.length+b.length>8||(k!=='sect'||big)&&W.used['@'+a]&&i<40)continue;const n=a+b;if(!W.used[n]||i>50){W.used[n]=1;if(k!=='sect'||big)W.used['@'+a]=1;return n}}return r.p(N.a)+r.p(N.b)}
const placeName=(r,W,cv)=>{const N=cv==='w'?WORG.place:ORGNAME.place;let n;for(let i=0;i<20;i++){n=r.p(N.a)+r.p(N.b);if(!W.used[n])break}W.used[n]=1;return n};
const rootId=(W,s)=>{let o=s.o,g=0;while(o>=0&&W.o[o]&&W.o[o].o>=0&&g++<20)o=W.o[o].o;return o},rootOf=(W,s)=>W.o[rootId(W,s)]||null;
const topOf=rootId;
const inOrg=(W,s,id)=>{for(let o=s.o,g=0;o>=0&&g++<20;o=W.o[o].o)if(o===id)return true;return false};
const chainOf=(W,s)=>{const l=[];for(let o=s.o,g=0;o>=0&&g++<20;o=W.o[o].o)l.push(W.o[o]);return l};
const landOf=(W,o)=>W.s.filter(s=>!s.d&&inOrg(W,s,o.id));
const tops=(W,cv)=>W.o.filter(o=>!o.d&&o.o<0&&(!cv||o.cv===cv));
const capOf_=(W,o)=>{const c=W.s[o.cap];if(c&&!c.d&&inOrg(W,c,o.id))return c;const l=landOf(W,o);if(!l.length)return null;const b=l.reduce((a,x)=>x.p>a.p?x:a);o.cap=b.id;return b};
// 鄰居：地靠著地
const nbrs=(W,o)=>{const A=landOf(W,o);if(!A.length)return[];return tops(W).filter(b=>b!==o).map(b=>{const B=landOf(W,b);let m=9e9;for(const p of A)for(const q of B){const d=dist(p,q);if(d<m)m=d}return[m,b]}).filter(x=>x[0]<9e9).sort((a,b)=>a[0]-b[0]).map(x=>x[1])};
const kin=(W,s)=>W.s.filter(t=>t.c===s.c&&t.id!==s.id);
const near2=(W,a,n=6,f=()=>1)=>W.s.filter(s=>s.id!==a.id&&f(s)).sort((p,q)=>dist(p,a)-dist(q,a)).slice(0,n);
const rankN=(W,g)=>RANKS[W.rank].l[clamp(g,0,RANKS[W.rank].l.length-1)];
const art=(c,r)=>CANON[c].rd[r];

// ---------- 人 ----------
function mkNpc(W,o={},r=Q){const sx=o.sx||(r.c(.5)?'m':'f'),rl=clamp(o.rl??0,0,9),cv=o.cv||(o.s>=0&&W.s[o.s]?W.s[o.s].cv:'e'),N=NAMES;let n=o.n;
 if(!n)for(let i=0;i<30;i++){n=cv==='w'?r.p(WN[sx])+'．'+r.p(WN.e):r.c(.12)&&rl>1?r.p(N.dao):r.p(N.sur)+(r.c(.24)?r.p(N.u):r.p(N[sx]));if(!Object.values(W.n).some(x=>x.n===n))break}
 const lo=rl?LIFE[rl-1]*.5:19,hi=LIFE[rl]*.72,age=o.age??Math.round(lo+(Math.max(lo+4,hi)-lo)*r()**1.6);
 const p={id:W.nid++,n,sx,cv,b:W.year-age,rl,s:o.s??-1,og:-1,pos:0,av:o.av??pickAv(W,sx,cv,o.yao,r),at:o.at||r.p('劍火雷水山音影光'),de:o.de||r.p('鐘城鏡空樹鱗誓命'),ob:r.i(0,OBSESS.length-1),q:r.i(0,QUIRK.length-1),v:r.p(VOICE.map((x,i)=>[x,i]).filter(([x])=>!x.cv||x.cv===cv))[1],f:r.i(1,2**30),d:0};if(o.yao)p.yao=1;if(o.cast)p.cast=o.cast;W.n[p.id]=p;return p}
const newMaster=(W,s,r=Q)=>mkNpc(W,{s:s.id,cv:s.cv,rl:clamp(1+Math.round(s.p*.4+r()*1.6-.6),1,6)},r);
// 三十六個人，每一劫都落在不一樣的地方
function cast(W,r,mem){const byK={};for(const o of tops(W))(byK[o.cv+o.k]=byK[o.cv+o.k]||[]).push(o);for(const k in byK)byK[k].sort((a,b)=>landOf(W,b).length-landOf(W,a).length);const home={};const key=c=>c.civ+c.org;
 const put=(c,o)=>{const role=c.role,l=o?landOf(W,o):[],s=o&&role==='head'?capOf_(W,o):o?r.p(l):null,rl=clamp(c.rl+r.i(-1,1)*(c.rl>3?1:0),0,8),age=Math.round(clamp(typeof c.age==='number'?c.age:+(String(c.age).match(/\d+/)||[40])[0],20,LIFE[rl]*.6));
  const p=mkNpc(W,{n:c.n,sx:c.sx,cv:c.civ,rl,age,s:s?s.id:-1,av:avId(c.av),at:c.atk,de:c.def,cast:c.id,yao:c.av[0]==='Y'},r);if(o){p.og=o.id;p.pos={head:6,second:5,general:5,elder:4,disciple:1,spy:2,wander:0}[role]??2;if(role==='head')o.ld=p.id}if(mem.includes(c.id))p.mem=1;home[c.id]=o||null;return p};
 const cs=[...CAST];const heads=r.sh(cs.filter(c=>c.role==='head'));
 for(const c of heads){const l=(byK[key(c)]||[]).filter(o=>!o.ld);put(c,l.length?(r.c(.75)?l[0]:r.p(l)):null)}
 const same={e02:'e01',e03:'e01',e14:'e01',e20:'e10',e07:'e10',w04:'w03',w06:'w05',w08:'w05',w07:'w02',w14:'w02'};
 for(const c of cs.filter(c=>c.role!=='head')){if(c.org==='none'){put(c,null);continue}const h=same[c.id]&&home[same[c.id]],l=byK[key(c)]||[];put(c,h&&r.c(.85)?h:l.length?r.p(l):r.p(tops(W,c.civ)))}}
// 每個大勢力坐著的人
function seat(W,o,r=Q){const c=capOf_(W,o);if(!c)return;const n=landOf(W,o).length;if(!o.ld||!W.n[o.ld]||W.n[o.ld].d){const m=W.n[c.m];const p=m&&!m.d&&!m.cast?m:mkNpc(W,{s:c.id,cv:o.cv,rl:clamp(3+(n>5?1:0)+r.i(0,2),2,7)},r);p.rl=Math.max(p.rl,3);p.og=o.id;p.pos=6;o.ld=p.id}
 const off=offs(W,o);for(const pos of[5,4,3]){if(off.filter(p=>p.pos===pos).length)continue;if(off.length>=4+(n>6?1:0))break;const s=r.p(landOf(W,o)),p=mkNpc(W,{s:s.id,cv:o.cv,rl:clamp(pos-1+r.i(-1,1),1,6)},r);p.og=o.id;p.pos=pos;off.push(p)}}
const offs=(W,o)=>Object.values(W.n).filter(p=>!p.d&&p.og===o.id&&p.pos>=3&&p.id!==o.ld).sort((a,b)=>b.pos-a.pos||b.rl-a.rl);
const ageOf=(W,p)=>(p.d||W.year)-p.b;
const ta=p=>p.sx==='f'?'她':'他';
const say=(p,k,r=Q)=>{const c=p.cast&&CASTM[p.cast];if(c&&c.say){const m={love:'warm',warm:'warm',hi:'hi',cold:'cold',busy:'busy',win:'win',lose:'lose',die:'die',war:'war',ask:'ask',mem:'mem'}[k]||'busy';return bare(sub(r.p(c.say[m]),p))}return bare(fill(r.p(VOICE[p.v][k]||VOICE[p.v].hi),{我:S?.me?.n||'你'}))};
const bare=s=>s.replace(/^「([\s\S]*)」$/,'$1');

// ---------- 勢力之間 ----------
const cvw=(o,t)=>o&&o.cv==='w'?west(t):t;
const grudge=(W,a,b,v)=>{a.gr[b.id]=clamp((a.gr[b.id]||0)+v,-10,12);b.gr[a.id]=clamp((b.gr[a.id]||0)+v,-10,12)};
const hate=(a,b)=>(a.gr[b.id]||0)+(a.cv!==b.cv?1.5:0);
const warOf=(W,a,b)=>W.wars.find(w=>(w.a===a.id&&(!b||w.b===b.id))||(w.b===a.id&&(!b||w.a===b.id)));
const enemies=(W,o)=>W.wars.filter(w=>w.a===o.id||w.b===o.id).map(w=>W.o[w.a===o.id?w.b:w.a]);
const kp=(W,v)=>{if(W.free)return;W.kp=clamp(W.kp+v*(v>0?.3*(W.law.includes('mild')?.7:1):.45),0,100)};
function startWar(W,a,b,quiet){if(!a||!b||a===b||a.d||b.d||warOf(W,a,b)||(a.tr[b.id]||0)>W.year)return null;const w={a:a.id,b:b.id,y:W.year,sc:0,n:0};W.wars.push(w);grudge(W,a,b,3);a.al=a.al.filter(i=>i!==b.id);b.al=b.al.filter(i=>i!==a.id);kp(W,a.cv!==b.cv?2:1);if(!quiet)log(W,fill(cvw(a,Q.f(NEWS.war)),{甲:a.n,乙:b.n}),{k:'war',o:[a.id,b.id]});return w}
function endWar(W,w,why){W.wars=W.wars.filter(x=>x!==w);const a=W.o[w.a],b=W.o[w.b];a.tr[b.id]=b.tr[a.id]=W.year+Q.i(15,60);grudge(W,a,b,why==='peace'?-3:1);if(!a.d&&!b.d)log(W,fill(cvw(a,Q.f(NEWS.peace)),{甲:a.n,乙:b.n}),{k:'peace',o:[a.id,b.id]});kp(W,-1)}
function falls(W,o,by){if(o.d)return;o.d=W.year;W.o.forEach(q=>{let g=0,x=q;while(x&&x.o>=0&&g++<20)x=W.o[x.o];if(x===o)q.d=q.d||0});W.wars=W.wars.filter(w=>w.a!==o.id&&w.b!==o.id);const L=W.s.filter(s=>!s.d&&inOrg(W,s,o.id));L.forEach(s=>{s.o=by?by.id:-1});W.o.forEach(q=>{if(!q.d&&q.o===o.id)q.d=W.year});const ld=W.n[o.ld];Object.values(W.n).forEach(p=>{if(p.og===o.id){p.og=by&&Q.c(.4)?by.id:-1;p.pos=p.og>=0?Math.min(2,p.pos):0}});
 log(W,by?fill(cvw(o,Q.f(NEWS.fall)),{甲:o.n,乙:by.n}):`${o.n}散了，沒有人宣布，是大家自己不來的。`,{k:'fall',o:[o.id]});kp(W,2);if(ld&&!ld.cast&&!ld.d&&Q.c(.6)&&!relOf(ld.id))ld.d=W.year;if(S?.me&&S.me.og===o.id){S.me.og=by?by.id:-1;S.me.pos=0;S.me.merit=0;S.me.note=by?`${o.n}沒了，你現在算是${by.n}的人。`:`${o.n}沒了。你自由了，也沒有飯了。`}Map_&&(Map_.dirty=1)}
// 一塊地換了主人
function cede(W,s,to){const from=rootOf(W,s);s.o=to.id;Map_&&(Map_.dirty=1);if(from&&!landOf(W,from).length)falls(W,from,to)}
const champ=(W,o)=>{const l=Object.values(W.n).filter(p=>!p.d&&p.og===o.id&&p.rl>0&&(p.pos>=2)).sort((a,b)=>b.rl-a.rl);const g=Object.values(W.n).filter(p=>!p.d&&p.og<0&&p.cast&&p.cv===o.cv&&p.rl>=5&&Q.c(.05));return g[0]&&Q.c(.6)?g[0]:l.length>1&&Q.c(.35)?l[1]:l[0]||W.n[o.ld]};
const formsOf=cv=>FORMS.filter(f=>f.civ===cv),formAdv=(a,b)=>a.win.includes(b.n)?1:b.win.includes(a.n)?-1:0;
// 一場仗。先算好，再演
function battle(W,w,o={}){const A=W.o[w.a],B=W.o[w.b],r=Q,ca=o.ca||champ(W,A),cb=o.cb||champ(W,B),fa=o.fa||r.p(formsOf(A.cv)),fb=o.fb||r.p(formsOf(B.cv));
 const adv=formAdv(fa,fb),sc=(A.army-B.army)*.024+(A.mo-B.mo)*.01+adv*.75+((ca?ca.rl:0)-(cb?cb.rl:0))*.4+(o.mod||0)+(r()*2.4-1.2),win=sc>.28?1:sc<-.28?-1:0;
 const LA=landOf(W,A),LB=landOf(W,B),L=win>=0?LB:LA,V=win>=0?LA:LB;let at=null,m=9e9;for(const p of L)for(const q of V){const d=dist(p,q)+r()*60;if(d<m){m=d;at=p}}
 return{a:A.id,b:B.id,ca:ca?ca.id:0,cb:cb?cb.id:0,fa:fa.n,fb:fb.n,adv,sc,win,at:at?at.id:(L[0]||V[0]||W.s[0]).id,duel:ca&&cb?Math.sign((ca.rl-cb.rl)*.5+(r()*2-1)+win*.5):win}}
const holds=(W,cv)=>W.s.filter(s=>!s.d&&(rootOf(W,s)||{cv:s.cv}).cv===cv).length;
// 打完，天下照著改
function settle(W,w,b,o={}){const A=W.o[b.a],B=W.o[b.b],r=Q,X=b.win>=0?A:B,Y=b.win>=0?B:A,out=[],s=W.s[b.at];w.n++;const la=r.i(5,11),lb=b.win?r.i(13,24):r.i(8,14);X.army=clamp(X.army-(b.win?la:lb),0,100);Y.army=clamp(Y.army-lb,0,100);X.gold=clamp(X.gold-r.i(3,7),0,100);Y.gold=clamp(Y.gold-r.i(4,9),0,100);
 if(b.win){X.mo=clamp(X.mo+4,0,100);Y.mo=clamp(Y.mo-8,0,100);w.sc+=b.win*r.i(16,30)}else{X.mo=clamp(X.mo-3,0,100);Y.mo=clamp(Y.mo-3,0,100)}
 const ca=W.n[b.ca],cb=W.n[b.cb],top=Math.max(ca?ca.rl:0,cb?cb.rl:0);kp(W,.7+(top>=5?.9:top>=4?.5:0)+(A.cv!==B.cv?.5:0));
 // 地形記得
 if((top>=4&&r.c(o.see?.5:.2)||o.scar)&&W.scars.length<26&&s){const cs=SCAR.filter(c=>!W.scars.some(x=>x.n===c.n)),c=r.p(cs.length?cs:SCAR);const sc={k:c.k,n:c.n,t:c.t,x:s.x+r.i(-34,34),y:s.y+r.i(18,44),y0:W.year,by:[ca?ca.n:'',cb?cb.n:'']};W.scars.push(sc);b.scar=sc;Map_&&(Map_.dirty=1)}
 // 有人回不來
 const ls=b.duel>0?cb:b.duel<0?ca:null;if(ls&&!ls.d&&b.win&&r.c(ls.cast?(relOf(ls.id)?.05:.06):.24)&&ls.id!==o.me){slay(W,ls,`死在${s?s.pl:'陣前'}`);b.die=ls.id}
 const keep=X.cv!==Y.cv&&holds(W,Y.cv)<=9;if(b.win&&s&&rootOf(W,s)===Y&&!keep&&(r.c(X.cv===Y.cv?.5:.34)||Y.army<8)){cede(W,s,X);b.took=1}
 if(!o.quiet)log(W,b.win?`${X.n}在${s?s.pl:'界上'}打贏${Y.n}，用的是「${b.win>=0?b.fa:b.fb}」。${b.took?`${s.n}換了旗子。`:''}`:`${A.n}和${B.n}在${s?s.pl:'界上'}打了一場，天黑了，各自回去數人。`,{k:'war',o:[A.id,B.id],s:s?s.id:undefined});
 if(b.scar)log(W,`地圖要重畫。${s.pl}旁邊多了一個地方，叫「${b.scar.n}」。`,{k:'scar'});
 if(!X.d&&!Y.d){if(Y.army<=3&&landOf(W,Y).length<=2&&!keep){falls(W,Y,X)}else if(Math.abs(w.sc)>=62||Y.army<=5||w.n>=6&&r.c(.5)||X.gold<=2){if(b.win&&!keep&&landOf(W,Y).length>1&&r.c(.4)){const c=near2(W,capOf_(W,X)||s,40,t=>!t.d&&rootOf(W,t)===Y&&t.id!==Y.cap)[0];if(c)cede(W,c,X)}if(!Y.d&&!X.d)endWar(W,w)}}
 return b}
// 主線要用到的人，在主角這一世裡死不了
const KEEP=new Set(['e18','e09','e01','w02','w07','e12','e08','e05','e11','e13','e14','e17','w04','w11','w13','e19','e06','e02','w12','e21','e04','w14','w08','e03']);
function slay(W,p,why,force){if(p.d||p.id===W.yan||(!force&&p.cast&&KEEP.has(p.cast)&&S?.me?.st&&!S.me.dead))return;p.d=W.year;p.why=why||'';const o=p.og>=0&&W.o[p.og];if(p.s>=0&&W.s[p.s]&&W.s[p.s].m===p.id&&!W.s[p.s].d)W.s[p.s].m=newMaster(W,W.s[p.s]).id;if(o&&!o.d&&o.ld===p.id)succeed(W,o,p);else if(p.cast||relOf(p.id))log(W,`${p.n}${why||'死了'}。`,{k:'death',p:p.id});if(p.cast)W.dead.push(p.cast);kp(W,p.cast&&p.rl>5?1.5:.2)}
// 換人坐
function succeed(W,o,old){const m=S?.me,l=offs(W,o);if(m&&!m.dead&&m.og===o.id&&m.pos===5&&!S.sim){S.vac=o.id;o.ld=l[0]?l[0].id:0;log(W,`${old.n}不在了，${o.n}的位子空著。`,{k:'court',o:[o.id]});if(!o.ld)seat(W,o);return}const p=l[0]&&Q.c(.85)?l[0]:null;o.ld=0;if(p){p.pos=6;o.ld=p.id}seat(W,o);const n=W.n[o.ld];o.mo=clamp(o.mo-8,0,100);log(W,`${old?old.n+'不在了，':''}${n?n.n:'沒有人'}坐上${o.n}${KIND[o.k]?KIND[o.k].seat:''}的位子。`,{k:'court',o:[o.id],p:n?n.id:0})}

// ---------- 世界自己會動 ----------
function log(W,t,o={}){W.log.push({y:W.year,t,...o});if(W.log.length>220)W.log.splice(0,W.log.length-220)}
function killSchool(W,s,why){s.d=W.year;const m=W.n[s.m];if(m&&!m.d&&Q.c(.5)&&!relOf(m.id)&&!m.cast)m.d=W.year;const o=rootOf(W,s);log(W,`${s.n}沒了。${why||'最後一個走的人把鑰匙留在門上。'}`,{k:'fall',s:s.id});if(o&&!landOf(W,o).length)falls(W,o,null);if(S?.me?.sch===s.id){S.me.sch=-1;S.me.note='你的山門沒了。'}Map_&&(Map_.dirty=1)}
function splitSchool(W,s){const used=W.s.filter(t=>t.c===s.c).map(t=>t.r),free=CANON[s.c].rd.map((_,i)=>i).filter(i=>!used.includes(i)),sp=W.spare.map((p,i)=>[p,i]).filter(x=>x[0][2]===s.cv).sort((a,b)=>Math.hypot(a[0][0]-s.x,a[0][1]-s.y)-Math.hypot(b[0][0]-s.x,b[0][1]-s.y));if(!free.length||!sp.length)return;const[x,y]=W.spare.splice(sp[0][1],1)[0];
 const t={id:W.s.length,n:orgName(Q,'sect',W,s.cv),c:s.c,r:Q.p(free),cv:s.cv,g:clamp(s.g+Q.i(-1,1),0,RANKS[W.rank].l.length-1),o:s.o,x,y,p:Math.max(1,s.p-Q.i(1,3)),m:0,b:W.year,d:0,par:s.id,why:Q.i(0,SPLITS.length-1),md:Q.i(-2,1),pl:placeName(Q,W,s.cv)};W.s.push(t);t.m=newMaster(W,t).id;log(W,`${s.n}分了家。出去的叫${t.n}，讀的還是${CANON[s.c].n}，改信「${art(t.c,t.r).pa}」。理由：${SPLITS[t.why]}`,{k:'split',s:t.id});Map_&&(Map_.dirty=1);return t}
const AGG={e01:1.7,e06:1.1,e10:1.4,e21:.6,w01:1,w02:.9,w03:1.5,w05:.8,w09:.6,w13:1.3};
function worldStep(W){const r=Q,T=tops(W);if(T.length<3)return;
 for(const o of T){const n=landOf(W,o).length,war=!!warOf(W,o);if(!n){falls(W,o,null);continue}o.gold=clamp(o.gold+n*.32-o.army*.035+(o.tax||0)*2,0,100);if(o.gold>12)o.army=clamp(o.army+(war?.8:1.5)+(o.army<25?1.2:0),0,Math.min(100,30+n*5));else o.army=clamp(o.army-1.5,0,100);o.mo=clamp(o.mo+(55-o.mo)*.06-(o.tax||0)*2-(war?.6:0),0,100);if(!W.n[o.ld]||W.n[o.ld].d)succeed(W,o,W.n[o.ld])}
 // 主事的人各有各的主意
 const o=r.p(T);if(!o.d&&W.n[o.ld]&&o.ld!==-9){const mine=S?.me&&!S.me.dead&&S.me.og===o.id&&S.me.pos===6;if(!mine){const ag=AGG[W.n[o.ld].cast]||1,war=warOf(W,o),nb=nbrs(W,o).slice(0,5),t=r.w(nb,b=>Math.max(.1,hate(o,b)+2)*(o.army>b.army?1.6:.6)*(o.al.includes(b.id)?.05:1));
  const act=r.w(['war','peace','ally','grudge','split','calm','odd'],(_,i)=>[t&&!war&&o.army>30&&W.year-W.b0>8?(landOf(W,o).length>14?.35:.75)*ag*(1+W.chaos*.3)*(.5+hate(o,t)*.18):0,war?1:.1,.7,.8,(o.mo<30?1.6:.25)+Math.max(0,landOf(W,o).length-11)*.16,1,.9][i]);
  if(act==='war')startWar(W,o,t);else if(act==='peace'){const w=warOf(W,o);if(w&&w.n>0)endWar(W,w,'peace')}
  else if(act==='ally'){const b=nb.find(b=>b.cv===o.cv&&hate(o,b)<1&&!o.al.includes(b.id));if(b){o.al.push(b.id);b.al.push(o.id);grudge(W,o,b,-2);log(W,fill(cvw(o,Q.f(NEWS.peace)),{甲:o.n,乙:b.n}),{k:'pax',o:[o.id,b.id]})}}
  else if(act==='grudge'&&t){grudge(W,o,t,1);if(r.c(.5))log(W,fill(cvw(o,Q.f(NEWS.court)),{甲:o.n,乙:t.n}),{k:'court',o:[o.id]})}
  else if(act==='split'){const L=landOf(W,o);if((o.mo<30||L.length>11)&&L.length>4&&r.c(.7)){const a=r.p(L.filter(s=>s.id!==o.cap)),q=[...L].filter(s=>s.id!==o.cap).sort((x,y)=>dist(a,x)-dist(a,y)).slice(0,Math.max(1,Math.round(L.length*.35))),u=mkOrg(W,r,o.cv==='w'?r.p(['kingdom','league','knights','cities']):r.p(EK),-1,o.cv);q.forEach(s=>s.o=u.id);u.cap=a.id;u.army=Math.round(o.army*.4);o.army=Math.round(o.army*.6);u.mo=70;const lead=Object.values(W.n).find(p=>!p.d&&p.cast&&p.og===o.id&&p.pos>0&&p.pos<6&&r.c(.4));if(lead){u.ld=lead.id;lead.og=u.id;lead.pos=6}seat(W,u);log(W,`${o.n}裂了。${q.length>1?`${cn(q.length)}座山門`:a.n}跟著${W.n[u.ld].n}出去，國號叫${u.n}。`,{k:'fall',o:[o.id,u.id]});startWar(W,u,o);Map_&&(Map_.dirty=1)}else if(W.s.filter(s=>!s.d).length<120){const s=r.p(L);if(s&&s.p>=3)splitSchool(W,s)}}
  else if(act==='odd')log(W,fill(cvw(o,Q.f(NEWS.odd)),{甲:o.n,乙:t?t.n:o.n}),{k:'odd'})}}
 // 給對面佔去的地方，隔些年會自己打回來
 if(r.c(.16)){const l=W.s.filter(s=>!s.d&&rootOf(W,s)&&rootOf(W,s).cv!==s.cv&&!inOrg(W,s,S?.me?.og??-9)),s=l.length?r.p(l):null;if(s){const from=rootOf(W,s),t=tops(W,s.cv).filter(o=>landOf(W,o).length).sort((a,b)=>Math.min(...landOf(W,a).map(q=>dist(q,s)))-Math.min(...landOf(W,b).map(q=>dist(q,s))))[0];if(t)s.o=t.id;else{const u=mkOrg(W,r,s.cv==='w'?r.p(WK):r.p(EK),-1,s.cv);u.cap=s.id;s.o=u.id;u.army=35;seat(W,u)}from.mo=clamp(from.mo-4,0,100);log(W,`${s.pl}的人把${from.n}趕了出去，${s.n}重新換回自己這邊的旗子。`,{k:'war',o:[from.id,rootId(W,s)],s:s.id});if(!landOf(W,from).length)falls(W,from,null);Map_&&(Map_.dirty=1)}}
 if(r.c(.05)){const l=W.s.filter(s=>!s.d&&s.id!==S?.me?.sch),s=r.p(l);if(l.length>40&&s.p<3)killSchool(W,s)}
 // 世界大戰
 if(!W.ww&&W.kp>45&&r.c(.12)&&W.year-W.b0>40)startWW(W);
 if(W.ww&&!W.wars.some(x=>W.o[x.a].cv!==W.o[x.b].cv)&&W.year-W.ww>30)W.ww=0}
// 世界大戰
function startWW(W){if(W.ww||!tops(W,'e').length||!tops(W,'w').length)return;{W.ww=W.year;const e=tops(W,'e').sort((a,b)=>b.army-a.army).slice(0,3),w=tops(W,'w').sort((a,b)=>b.army-a.army).slice(0,3);W.wars.filter(x=>W.o[x.a].cv===W.o[x.b].cv).forEach(x=>endWar(W,x,'peace'));e.forEach((a,i)=>{const b=w[i%w.length];a.tr[b.id]=b.tr[a.id]=0;startWar(W,a,b,1)});log(W,`界線兩邊同一天出兵。東邊的旗子上寫「誅魔」，西邊的旗子上寫的也是這兩個字，各用各的文字。`,{k:'war'});kp(W,5);S&&(S.wwnew=1)}}
// 沒有你的仗，也照樣打
function autoWars(W,skip){for(const w of[...W.wars]){if(w===skip||!W.wars.includes(w))continue;if(Q.c(.72))settle(W,w,battle(W,w))}}
function castNews(W){const l=Object.values(W.n).filter(p=>p.cast&&!p.d&&CASTM[p.cast].self.length);if(!l.length)return;for(let i=0;i<2;i++){const p=Q.w(l,p=>relOf(p.id)?3:1),c=CASTM[p.cast],u=W.cs||(W.cs={}),k=c.self.map((_,i)=>i).filter(i=>!(u[p.cast]||[]).includes(i));if(!k.length&&W.year-((W.cy||(W.cy={}))[p.cast]||0)<60)continue;const j=Q.p(k.length?k:c.self.map((_,i)=>i)),s=c.self[j],x=typeof s==='object'?s.x:0;if(x==='die'&&(Q.c(.85)||relOf(p.id)))continue;(u[p.cast]=u[p.cast]||[]).push(j);if(u[p.cast].length===c.self.length)(W.cy||(W.cy={}))[p.cast]=W.year;if(u[p.cast].length>c.self.length)u[p.cast]=[j];log(W,sub(typeof s==='object'?s.t:s,p),{k:'cast',p:p.id});const o=p.og>=0?W.o[p.og]:null;
  if(x==='war'&&o&&!o.d){const b=nbrs(W,o).sort((a,b)=>hate(o,b)-hate(o,a))[0];if(b&&Q.c(.5))startWar(W,o,b)}else if(x==='peace'&&o){const w=warOf(W,o);if(w&&Q.c(.6))endWar(W,w,'peace')}else if(x==='rise'&&p.rl<8&&Q.c(.6))p.rl++;else if(x==='fall'&&p.rl>1&&Q.c(.4))p.rl--;else if(x==='die')slay(W,p,'死了')}}
function people(W,yrs){const r=Q;for(const p of Object.values(W.n)){if(p.d||p.id===W.yan||S?.me?.ft?.w===p.id)continue;const kn=relOf(p.id),boss=p.s>=0&&W.s[p.s]&&W.s[p.s].m===p.id,a=ageOf(W,p),L=LIFE[p.rl]*(.82+(p.f%100)/400);
  if(a>L){if(p.cast&&(p.rl<8&&r.c(kn?.8:.7)||KEEP.has(p.cast)&&S?.me?.st&&p.rl<8)){p.rl++;if(p.rl>3&&r.c(.5))log(W,`${p.n}過了${p.cv==='w'?'審':'劫'}，到了${realm(p.rl,p.cv)}。`,{k:'ascend',p:p.id,x:p.rl})}else{const c=p.cast&&CASTM[p.cast];p.d=W.year;p.why='壽盡';const o=p.og>=0?W.o[p.og]:null;if(p.cast)W.dead.push(p.cast);if(c)log(W,`${p.n}走了。${sub(c.end[kn&&kn.k==='foe'?'foe':kn&&kn.v>=3?'friend':'none'],p)}`,{k:'death',p:p.id});else if(kn)log(W,`${p.n}走了，活了${cn(a)}歲。`,{k:'death',p:p.id});if(o&&!o.d&&o.ld===p.id)succeed(W,o,p)}}
  else{const dr=OBSESS[p.ob].drive,q=(p.cast?1.5:dr==='qi'?1.6:dr==='fun'||dr==='peace'?.6:1)*yrs/(LIFE[p.rl]*.62);if(p.rl<8&&r.c(Math.min(.4,q*(p.rl>5?.3:.8)))){p.rl++;if(kn||p.rl>5)log(W,`${p.n}過了${p.cv==='w'?'審':'劫'}，到了${realm(p.rl,p.cv)}。`,{k:'ascend',p:p.id,x:p.rl})}}
  if(p.d&&boss){const s=W.s[p.s];if(!s.d)s.m=newMaster(W,s).id}}
 for(const o of tops(W))seat(W,o);
 const ks=Object.keys(W.n);if(ks.length>460)for(const k of ks){const p=W.n[k];if(!p.cast&&!relOf(p.id)&&!(p.s>=0&&W.s[p.s].m===p.id)&&!(p.og>=0&&!p.d)&&!p.pm&&p.id!==W.yan)delete W.n[k]}}
const relOf=id=>S&&S.me&&S.me.rel&&S.me.rel[id];
const castP=(W,id)=>Object.values(W.n).find(p=>p.cast===id);
let S=null,Map_=null;
