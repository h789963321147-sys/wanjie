// ---------- 你 ----------
const SK_='wanjie1';
const META0=()=>({v:1,no:1,lives:0,graves:[],cl:[],law:[],free:0,yan:0,best:0,ends:0});let META=META0();
const ORI=['beast','orphan','noble','pill','spirit'],STAT={heart:'道心',luck:'機緣',bone:'根骨',charm:'風采',fame:'名聲',karma:'業',atk:'戰力'},FXN={qi:'氣',atk:'攻',def:'守',life:'壽',heart:'心',luck:'機',charm:'貌',sense:'察',heal:'癒'};
const NR=()=>RANKS[S.w.rank].l.length;
const openings=W=>{const n=[5,4,3][W.law.includes('calm')?0:W.chaos],r=Rng(W.seed^0x0a);let l=r.sh(ORI).slice(0,n);if(n<5&&!l.includes('orphan'))l[0]='orphan';l=ORI.filter(x=>l.includes(x));if(META.best>=5||META.no>=3||r()<.08)l.push('deva');return l};
function newMe(o){const W=S.w,r=Q,or=ORIGIN[o.or],live=W.s.filter(s=>!s.d);const d=r.i(0,59),mz=r.i(0,59),h=r.i(0,59),b=W.year-16;
 const st={heart:r.i(3,6),luck:r.i(3,6),bone:r.i(3,6),charm:r.i(3,6),fame:0,karma:0};let stone=W.law.includes('rich')?60:r.i(4,16),lifep=0;const add=f=>{for(const[k,v]of Object.entries(f||{}))if(k in st)st[k]+=v;else if(k==='stone')stone=Math.max(0,stone+v);else if(k==='life')lifep+=v};add(or.fx);if(o.or==='beast')add(BEAST[o.bs].fx);
 for(const k of['heart','luck','bone','charm'])st[k]=clamp(st[k],1,9);const weak=[...live].sort((a,b)=>a.p-b.p).slice(0,Math.ceil(live.length*.6));
 const loc=(o.or==='noble'?r.p(live.filter(s=>chainOf(W,s).some(x=>x.k==='empire')))||r.p(live):r.p(weak)).id;
 S.me={n:o.n,sx:o.sx,lk:o.lk,or:o.or,bs:o.bs??-1,b,z:[((b%60)+60)%60,mz,d,h],st,stone,lifep,rl:0,qi:0,inj:0,loc,sch:-1,arts:[],main:-1,rel:{},cnt:{},once:[],seen:[],pk:[],tr:[],yg:0,f:o.f||r.i(1,2**30),log:[],tn:0,rs:0,yp:0,br:r.i(0,or.birth.length-1)};return S.me}
const place=id=>S.w.s[id];
const artsOf=(m,c=m.main)=>m.arts.filter(a=>a.c===c);
const bestCanon=m=>[m.main,artsOf(m).length];
const ever=c=>new Set(S.w.s.filter(s=>s.c===c).map(s=>s.r)).size;
const grade=m=>{const l=artsOf(m);return l.length?Math.max(...l.map(a=>a.g)):0};
const whole=m=>m.main>=0&&S.w.s.every(s=>s.c!==m.main||m.arts.some(a=>a.c===s.c&&a.r===s.r));
const capOf=m=>{const l=artsOf(m);if(!l.length)return 0;return clamp(Math.round(2+grade(m)/(NR()-1)*2+(l.length-1)*1.25+(whole(m)?1:0)),1,9)};
const has=(m,p)=>m.pk.includes(p);
const artSum=(m,k)=>artsOf(m).reduce((a,x)=>a+(art(x.c,x.r).fx[k]||0),0);
const lifeMax=m=>Math.round(LIFE[m.rl]*(1+(m.lifep+(has(m,'long')?15:0)+Math.min(24,artSum(m,'life')*3))/100));
const myAge=m=>S.w.year-m.b;
const statV=(m,k)=>{const s=m.st;if(k==='atk')return 4+s.bone*.25+artSum(m,'atk')*.45+artSum(m,'def')*.2+grade(m)/(NR()-1)*1.4-m.inj*.6;if(k==='fame')return clamp(3+s.fame*.3,1,12);if(k==='karma')return clamp(6-s.karma*.5,0,10);return s[k]+Math.min(2.5,Math.max(0,artSum(m,k))*.4)};
function chance(by,d,o={}){const m=S.me;let p=.5+(statV(m,by)-d)*.1-m.inj*.02-m.rl*.022;if(o.who&&by==='atk')p-=(o.who.rl-m.rl)*.12;if(o.foe&&has(m,'grudge'))p+=.2;if(o.trial)p+=(has(m,'storm')?.1:0)+(S.w.law.includes('mild')?.1:0)-.05-m.rl*.045;return clamp(p+(o.plus||0),.05,.95)}
const oddW=p=>p>=.82?'很穩':p>=.64?'多半成':p>=.45?'一半一半':p>=.28?'有點懸':'找死';
const gainOf=m=>{const l=artsOf(m);return Math.max(1,(l.length?4.5+Math.min(6,artSum(m,'qi')*.8)+grade(m)/(NR()-1)*2.5+(l.length-1)*.8:2.5)+m.st.bone*.3+(m.sch>=0?1:0)+(has(m,'root')?3:0)-m.inj*1.4)};
const bond=(id,v=0,k)=>{const R=S.me.rel,x=R[id]||(R[id]={v:has(S.me,'thread')?2:0,k:'none',t:[]});x.v=clamp(x.v+v,-10,10);if(k)x.k=k;if(x.k==='none'){if(x.v>=4)x.k='friend';if(x.v<=-5)x.k='foe'}return x};
const note=(id,t)=>{const x=bond(id);x.t.push([S.w.year,t]);if(x.t.length>8)x.t.shift()};
const MARK={friend:'朋友',lover:'相好',mate:'道侶',foe:'仇人',master:'師父',disciple:'徒弟',child:'孩子',kin:'家人',none:'認識'};
const alive=()=>Object.keys(S.me.rel).map(i=>S.w.n[i]).filter(p=>p&&!p.d&&p.id!==S.w.yan);
function learn(c,r,g){const m=S.me;if(m.arts.some(a=>a.c===c&&a.r===r)){m.qi=clamp(m.qi+6,0,100);return[['這一種讀過了，再讀一次還是有收穫：修為 +6','']]}m.arts.push({c,r,g});const o=[[`學到讀法「${art(c,r).n}」（${rankN(S.w,g)}）`,'big']];if(m.main<0){m.main=c;o.push([`主修 ${CANON[c].n}`,''])}else if(c===m.main){o.push([`同一句經，第 ${artsOf(m).length} 種讀法，天下一共 ${ever(c)} 種`,'big']);if(whole(m))o.push([`天下讀這句話的，你都讀過了${artsOf(m).length<5?'。剩下的要自己想':''}`,'big'])}return o}
const srcSchool=(m,k,p)=>{const W=S.w,no=s=>!m.arts.some(a=>a.c===s.c&&a.r===s.r),here=place(m.loc);if(k==='kin'&&m.main>=0){const l=W.s.filter(s=>s.c===m.main&&no(s));if(l.length)return Q.p(l)}if(k==='ruin'){const l=W.s.filter(s=>s.d&&no(s));if(l.length)return l.find(s=>s.c===m.main)||near2(W,here,1,s=>s.d&&no(s))[0]}if(p&&p.s>=0&&W.s[p.s]&&no(W.s[p.s]))return W.s[p.s];return(no(here)&&here)||near2(W,here,1,no)[0]};
function apply(f,p){const m=S.me,o=[];if(!f)return o;const sg=v=>v>0?'+'+v:v;
 for(let[k,v]of Object.entries(f)){
  if(k==='qi'){if(v>5)v=Math.round(v*.8);m.qi=clamp(m.qi+v,0,100);o.push([`修為 ${sg(v)}`,v<0?'bad':''])}
  else if(k==='life'){m.lifep+=v;o.push([`壽元 ${sg(Math.round(LIFE[m.rl]*v/100)||Math.sign(v))} 年`,v<0?'bad':''])}
  else if(k==='stone'){v=Math.round(v*(1+m.rl*.7)*(v>0&&has(m,'coin')?1.5:1)*(v>0&&S.w.law.includes('rich')?1.4:1));if(v<0)v=-Math.min(m.stone,-v);if(v){m.stone+=v;o.push([`靈石 ${sg(v)}`,v<0?'bad':''])}}
  else if(k==='inj'){v=Math.max(0,v-(has(m,'skin')?1:0));if(v){m.inj=Math.min(6,m.inj+v);o.push([v>1?'重傷':'受傷','bad'])}}
  else if(k==='heal'){if(m.inj){m.inj=Math.max(0,m.inj-(m.inj>3?2:1));o.push(['傷好了一些',''])}}
  else if(k in m.st){if(v>0&&k!=='fame'&&k!=='karma'&&m.st[k]>=6&&!Q.c(clamp(1-(m.st[k]-5)*.18,.03,1))){m.qi=clamp(m.qi+2,0,100);o.push(['修為 +2','']);continue}m.st[k]=clamp(m.st[k]+v,k==='fame'?-15:0,k==='fame'?30:12);o.push([`${STAT[k]} ${sg(v)}`,(k==='karma')===(v>0)?'bad':''])}
  else if(k==='rel'&&p){bond(p.id,v);o.push([`${p.n} ${v>0?'對你好一點了':'記你一筆'}`,v<0?'bad':''])}
  else if(k==='mark'&&p){const x=bond(p.id,v==='foe'?-4:v==='lover'||v==='mate'?3:v==='none'?0:2,v);x.k=v;if(v==='none')x.v=Math.min(x.v,3);o.push([v==='none'?`${p.n}和你，就到這裡`:`${p.n}：${MARK[v]}`,v==='foe'?'bad':'big'])}
  else if(k==='npc'&&p){if(v==='dead'){p.d=S.w.year;bond(p.id);if(p.s>=0&&S.w.s[p.s]&&S.w.s[p.s].m===p.id&&!S.w.s[p.s].d)S.w.s[p.s].m=newMaster(S.w,S.w.s[p.s]).id;o.push([`${p.n}死了`,'bad'])}else if(v==='up'){p.rl=Math.min(8,p.rl+1);o.push([`${p.n}到了${REALM[p.rl]}`,''])}else o.push([`${p.n}受傷了`,'bad'])}
  else if(k==='get'){const s=srcSchool(m,v,p);if(s)o.push(...learn(s.c,s.r,s.g))}
  else if(k==='join'&&p&&p.s>=0&&S.w.s[p.s]&&!S.w.s[p.s].d){m.sch=p.s;m.loc=p.s;o.push([`入了${S.w.s[p.s].n}`,'big']);Map_&&(Map_.dirty=1)}
  else if(k==='leave'&&m.sch>=0){o.push([`離開${place(m.sch).n}`,'bad']);m.sch=-1}
  else if(k==='clue'){m.yp+=.3;o.push(['籤筒自己響了一下',''])}}
 return o}

// ---------- 籤 ----------
const EV=id=>EVENTS.find(e=>e.id===id);
const lovable=p=>{const m=S.me,x=m.rel[p.id];return ageOf(S.w,p)>=20&&(m.lk==='a'||!m.lk||p.sx===m.lk)&&!(x&&['child','disciple','master','foe'].includes(x.k))};
const byMark=(w,k)=>alive().filter(p=>{const t=S.me.rel[p.id].k;return(w==='lover'?t==='lover'||(k!=='love'&&t==='mate'):t===w)&&(k!=='love'||ageOf(S.w,p)>=20)});
function stranger(k,d=0){const m=S.me,W=S.w,h=place(m.loc),s=Q.c(.72)?Q.p([h,...near2(W,h,7,x=>!x.d)].filter(x=>!x.d)):null;const sx=k==='love'&&(m.lk==='m'||m.lk==='f')?m.lk:undefined;const rl=clamp(m.rl+d+Q.w([-1,0,1],(_,i)=>[2,4,1.5][i]),0,8);
 const wild=Q.c(W.law.includes('wild')?.4:.1),p=mkNpc(W,{s:s?s.id:-1,rl,sx,n:wild?Q.p(NAMES.beast):undefined});if(wild)p.y=1+Q.i(0,BEAST.length-1);if(ageOf(W,p)<20)p.b=W.year-Q.i(20,34);return p}
const kidEv=e=>e.who==='stranger'&&e.c.some(c=>c.fx&&c.fx.mark==='child'),needS=e=>JSON.stringify(e).includes('{派}');
function pickWho(e){if(e.who&&kidEv(e))return mkNpc(S.w,{age:1,rl:0,s:-1});for(let i=0;i<8;i++){const p=pickOne(e);if(!p||!needS(e)||(p.s>=0&&S.w.s[p.s]&&!S.w.s[p.s].d))return p}return null}
function pickOne(e){const m=S.me,W=S.w,w=e.who,k=e.k,L=k==='love'||(k==='feast'&&e.once);if(!w)return null;
 if(['friend','lover','mate','foe','master','disciple','child'].includes(w))return Q.p(byMark(w,L?'love':k))||null;
 if(w==='stranger')return stranger(L?'love':k);const d=w==='strong'?1:w==='weak'?-1:0;
 const near=[place(m.loc),...near2(W,place(m.loc),6,s=>!s.d)].filter(s=>!s.d).map(s=>W.n[s.m]).filter(p=>p&&!p.d),kn=alive().filter(p=>!['foe'].includes(m.rel[p.id].k));let l=Q.c(.65)&&kn.length?kn:near;if(d)l=[...kn,...near].filter(p=>d>0?p.rl>m.rl:p.rl<m.rl||(m.rl===0&&p.rl===0));if(L)l=l.filter(lovable);return Q.p(l)||stranger(L?'love':k,d)}
function canEv(e){const m=S.me;if(e.r&&(m.rl<e.r[0]||m.rl>e.r[1]))return false;if(e.o&&!e.o.includes(m.or))return false;if(e.once&&m.once.includes(e.id))return false;const L=e.k==='love'||e.k==='feast';if(L&&myAge(m)<18)return false;if(m.lk==='n'&&(e.k==='love'||(e.k==='feast'&&e.once&&e.who)))return false;if(['friend','lover','mate','foe','master','disciple','child'].includes(e.who)&&!byMark(e.who,e.k==='love'||(e.k==='feast'&&e.once)?'love':e.k).length)return false;return true}
const lotN=()=>3+(has(S.me,'more')?1:0)+(S.w.law.includes('lot')?1:0);
function roll(){const m=S.me,W=S.w,god=TEN(m.z[2]%10,W.year),w=GODS[god].w,ok=EVENTS.filter(canEv),base={cult:1.5,lazy:.8,acc:.85,luck:1.3,bless:.6,love:1,feast:.6,duel:.9,foe:.3+(byMark('foe').length?1:0),world:1.1};const cats=Object.keys(base).filter(k=>ok.some(e=>e.k===k)),out=[];
 for(let i=0;i<lotN()&&cats.length;i++){const k=Q.w(cats,c=>base[c]*(w[c]||1)*(['foe','world','acc'].includes(c)?1+W.chaos*.18:1));cats.splice(cats.indexOf(k),1);const e=Q.w(ok.filter(x=>x.k===k),x=>(x.w||1)*(m.seen.includes(x.id)?.04:1)*(x.o?2.2:1)*(!m.arts.length&&JSON.stringify(x.c).includes('"get"')?3:1)*(x.k==='love'&&['mate','lover'].includes(x.who)?2.4:1));if(!e)continue;const p=pickWho(e);if(e.who&&!p)continue;out.push({e:e.id,k,w:p?p.id:0})}
 S.lots=out;const y=nextClue();if(!W.free&&!W.yan&&!META.yan&&y&&Q()<.05+m.rl*.012+Math.min(4,META.lives)*.015+m.yp){S.lots[Q.i(0,out.length-1)]={e:y.id,k:'yan',w:0};m.yp=0}
 if(META.yan&&out.length>1){const y=W.yan&&!m.yg?YANG:YANW[W.yw];if(y&&m.tn>=y.at)S.lots[1]={e:y.id,k:'yanw',w:0}}}
const sub=(s,p)=>{const m=S.me,W=S.w;return fill(s,{我:m.n,人:p?p.n:'那個人',其:p?ta(p):'他',派:p&&p.s>=0&&W.s[p.s]?W.s[p.s].n:'沒有門派',我派:m.sch>=0?place(m.sch).n:'你',地:place(m.loc).pl||place(m.loc).n,乙:near2(W,place(m.loc),1,s=>!s.d)[0]?.n||'隔壁',年:W.year})};
// 沒抽的籤落到別人頭上
function others(lots){const W=S.w,o=[];for(const l of lots){if(!FALL[l.k]||Q.c(.35))continue;const kn=alive().filter(p=>!['mate','child'].includes(S.me.rel[p.id].k));let p=Q.c(.45)&&kn.length?Q.p(kn):l.w?W.n[l.w]:null;if(p&&(S.me.rel[p.id]&&['mate','child'].includes(S.me.rel[p.id].k)))p=null;if(!p||p.d){const s=Q.p(W.s.filter(s=>!s.d));p=W.n[s.m]}if(!p||p.d)continue;const[t,x]=Q.p(FALL[l.k]);if(x==='dead'){p.d=W.year;if(p.s>=0&&W.s[p.s].m===p.id)W.s[p.s].m=newMaster(W,W.s[p.s]).id}if(x==='up'&&p.rl<8)p.rl++;const s=p.s>=0?W.s[p.s].n+'的':'';o.push(fill(t,{人:s+p.n,其:ta(p)}));log(W,fill(t,{人:s+p.n,其:ta(p)}),{p:p.id})}return o}
// 時間往前走
function pass(m){const W=S.w,[a,b]=STEP[m.rl],y=Q.i(a,b),n=clamp(Math.round(y/5)+1,1,7),L0=W.log.length?W.log[W.log.length-1]:null,out=[];const mark=W.log.length;let seen=W.log.slice();
 for(let i=0;i<n;i++){W.year+=Math.max(i<y%n?1:0,Math.floor(y/n)+(i<y%n?1:0)-(i<y%n&&Math.floor(y/n)===0?0:0));worldStep(W)}people(W,y);
 m.qi=clamp(m.qi+Math.round(gainOf(m)),0,100);if(m.inj&&Q.c(.42+artSum(m,'heal')*.1))m.inj--;m.tn++;
 const nw=W.log.filter(x=>!seen.includes(x)),score=x=>(x.s===m.sch&&m.sch>=0?9:0)+(x.s>=0&&W.s[x.s]&&W.s[x.s].c===m.main?5:0)+(x.p&&m.rel[x.p]?7:0)+(x.k==='odd'?2:1)+Q();
 for(const p of alive()){if(Q.c(.09)){out.push({t:fill(Q.p(DRIVE[OBSESS[p.ob].drive]),{人:p.n}),p:p.id});break}}
 S.news=[...out,...nw.sort((a,b)=>score(b)-score(a)).slice(0,3)].slice(0,4);return y}
// ---------- 比武 ----------
const BASIC=[{n:'一拳',st:'攻',pw:0,t:'沒有名字的一拳。'},{n:'蹲下',st:'守',pw:0,t:'看起來像在找東西。'},{n:'丟沙',st:'奇',pw:0,t:'不好看，但是有用。'}],BEAT={攻:'奇',奇:'守',守:'攻'},KE={木:'土',土:'水',水:'火',火:'金',金:'木'};
const stance=f=>{const g=k=>f[k]||0,a=g('atk')*1.25+g('qi')*.3,b=g('def')+(g('life')+g('heal')+g('heart'))*.6,c=g('luck')+g('charm')+g('sense');return a>=b&&a>=c?'攻':b>=c?'守':'奇'};
const move=(c,r,g)=>{const x=art(c,r);return{n:x.n,st:stance(x.fx),el:CANON[c].el,c,pw:1+g/(NR()-1)*2+Object.values(x.fx).reduce((a,b)=>a+b,0)*.12,t:x.r}};
const myMoves=()=>[...S.me.arts.map(a=>move(a.c,a.r,a.g)),...BASIC];
const hisMoves=p=>{const W=S.w,r=Rng(p.f),l=[];if(p.s>=0&&W.s[p.s]){const s=W.s[p.s];l.push(move(s.c,s.r,s.g));if(p.rl>3){const k=kin(W,s);if(k.length){const t=r.p(k);l.push(move(t.c,t.r,t.g))}}}else if(p.rl>0){const c=r.i(0,CANON.length-1);l.push(move(c,r.i(0,CANON[c].rd.length-1),r.i(0,NR()-1)))}return[...l,...BASIC]};
const HINT={攻:['{人}的肩膀先動了。','{人}往前站了半步。','{人}把袖子捲起來。'],守:['{人}把重心放低。','{人}沒有要先動的意思。','{人}吸了一口氣，沒吐。'],奇:['{人}看了一眼你背後。','{人}在笑。','{人}的左手不見了。']};
const TELL={win:['{甲}剋{乙}，你佔了上風。','你先到了一步。','這一下很漂亮，連你自己都嚇到。'],lose:['{乙}剋{甲}，你退了三步。','你慢了一步。','你看到的時候已經來不及了。'],even:['兩個人都沒有碰到對方。','打平。旁邊有人打了個哈欠。']};
function clash(a,b,p){const m=S.me;let s=BEAT[a.st]===b.st?3:BEAT[b.st]===a.st?-3:0;if(a.el&&b.el){if(KE[a.el]===b.el)s+=1;if(KE[b.el]===a.el)s-=1}s+=(a.pw-b.pw)*.8+(m.rl-p.rl)*1.3+(statV(m,'atk')-5)*.3+(Q()*3-1.5);return s>.7?1:s<-.7?-1:0}

// ---------- 自己安排 ----------
const canOwn=m=>m.main>=0&&m.rl>=3&&whole(m)&&artsOf(m).length<CANON[m.main].rd.length&&new Set([...S.w.s.filter(s=>s.c===m.main).map(s=>s.r),...artsOf(m).map(a=>a.r)]).size<CANON[m.main].rd.length;
const ownD=m=>5+Math.round(artsOf(m).length*.8);
const costOf=s=>Math.round((22+s.g/(NR()-1)*46)*(1+S.me.rl*.7));
function placeActs(s){const m=S.me,W=S.w,own=m.arts.some(a=>a.c===s.c&&a.r===s.r),mn=W.n[s.m],l=[],kn=s.c===m.main,law=W.law.includes('kin')?.2:0;
 if(s.d){if(!own)l.push({id:'dig',l:'挖他們留下來的書',by:'luck',d:4});l.push({id:'bow',l:'坐一晚，替他們念一遍'});return l}
 if(m.sch!==s.id)l.push({id:'join',l:m.sch>=0?'改投他們門下':'拜入門下',by:m.st.bone>m.st.charm?'bone':'charm',d:3+Math.round(s.p*.35)});
 if(!own){const c=costOf(s);l.push({id:'buy',l:`用 ${c} 靈石換讀法`,off:m.stone<c?`靈石只有 ${m.stone}`:''});if(kn)l.push({id:'beg',l:'說你也讀這句話',by:'charm',d:6-s.md,plus:law+(has(m,'kin')?.2:0)});l.push({id:'fight',l:`找掌門${mn?.n||''}討教`,duel:s.m});l.push({id:'steal',l:'半夜去抄',by:'luck',d:5+Math.round(s.p*.25)})}
 else if(m.rl>=4){const o=kin(W,s).filter(t=>!t.d&&m.arts.some(a=>a.c===t.c&&a.r===t.r));if(o.length)l.push({id:'unite',l:'勸他們跟分家的和好',by:'heart',d:7,plus:law})}
 l.push({id:'walk',l:s.id===m.loc?'在這裡走走，認識人':'去走一趟，認識人'});return l}
function manActs(p){const m=S.me,x=m.rel[p.id]||{v:0,k:'none'},l=[];if(p.d)return l;if(p.id===S.w.yan)return l;if(x.k==='foe'){l.push({id:'kill',l:'去把帳算清楚',duel:p.id});l.push({id:'peace',l:'帶一壺酒去',by:'heart',d:6});return l}
 l.push({id:'chat',l:'去找'+ta(p)+'聊聊'});l.push({id:'spar',l:'找'+ta(p)+'切磋',duel:p.id});const his=p.s>=0&&S.w.s[p.s]&&!m.arts.some(a=>a.c===S.w.s[p.s].c&&a.r===S.w.s[p.s].r);if(m.arts.length&&his&&x.v>=3)l.push({id:'swap',l:'交換讀法'});const g=Math.round(12*(1+m.rl*.7));l.push({id:'gift',l:`送 ${g} 靈石`,off:m.stone<g?`靈石只有 ${m.stone}`:''});
 if(x.k==='lover'&&myAge(m)>=18&&ageOf(S.w,p)>=20&&!alive().some(q=>m.rel[q.id].k==='mate'))l.push({id:'vow',l:'問'+ta(p)+'要不要一起住',by:'charm',d:8-Math.round(x.v*.4)});if(p.rl<m.rl-1&&x.v>=1&&!['disciple','lover','mate','child','master'].includes(x.k))l.push({id:'disc',l:'收'+ta(p)+'做徒弟',by:'fame',d:4});return l}
const line=(p,k)=>`${p.n}說：「${say(p,k)}」`;
function doAct(id,t,won){const m=S.me,W=S.w,M=k=>Q.p(MSG[k]);let p=[],fx={},who=null,title='';const s=t&&typeof t==='object'&&'c'in t?t:null,q=s?null:t;
 if(s)m.loc=s.id;if(s&&!s.d)who=W.n[s.m];if(q){who=q;if(q.s>=0&&W.s[q.s]&&!W.s[q.s].d)m.loc=q.s}const f=x=>fill(x,{派:s?s.n:'',人:who?who.n:'',其:who?ta(who):''});const ch=[];
 if(id==='sit'){title='閉關';p=[Q.p(SIT[m.rl<2?0:m.rl<5?1:2])[0]];fx=m.inj?{qi:3,heal:1}:{qi:6};m.cnt.sit=(m.cnt.sit||0)+1;who=null}
 else if(id==='own'){who=null;title=won?'自己的讀法':'還沒想到';p=[Q.p(MSG[won?'own':'noown'])];if(won){const c=m.main,u=new Set([...W.s.filter(s=>s.c===c).map(s=>s.r),...artsOf(m).map(a=>a.r)]),r=Q.p(CANON[c].rd.map((_,i)=>i).filter(i=>!u.has(i)));ch.push(...learn(c,r,Math.min(NR()-1,grade(m)+1)));p.push(art(c,r).r);fx={heart:1}}else fx={qi:-8,heart:Q.c(.5)?1:0}}
 else if(id==='join'){title=won?`入${s.n}`:`${s.n}不收`;p=[f(M(won?'join':'nojoin'))];if(won){if(m.sch>=0){fx={karma:1}}m.sch=s.id;Map_&&(Map_.dirty=1);bond(who.id,2,'master').k='master';note(who.id,'收你入門');p.push(line(who,'hi'));ch.push([`入了${s.n}`,'big'],...learn(s.c,s.r,s.g))}else fx={bone:Q.c(.5)?1:0,qi:3}}
 else if(id==='buy'){title='換讀法';m.stone-=costOf(s);p=[f(M('buy'))];ch.push(...learn(s.c,s.r,s.g))}
 else if(id==='beg'){title=won?'認親':'不認';p=[f(M(won?'beg':'nobeg'))];if(won){s.md=Math.min(2,s.md+1);bond(who.id,2);ch.push(...learn(s.c,s.r,s.g))}else{s.md--;fx={heart:Q.c(.4)?1:0}}}
 else if(id==='steal'){title=won?'抄完了':'被發現';p=[f(M(won?'steal':'nosteal'))];if(won){fx={karma:1};ch.push(...learn(s.c,s.r,s.g))}else{fx={inj:1,fame:-1,karma:1};bond(who.id,-4);p.push(line(who,'cold'))}}
 else if(id==='fight'){title=won?'討教':'討教，被請出來';if(won){p=[line(who,'lose'),'他把讀法寫給你，寫完看了一遍，又添了兩個字。'.replace('他',ta(who))];fx={fame:2};bond(who.id,-1);ch.push(...learn(s.c,s.r,s.g))}else{p=[line(who,'win'),'你自己走下山的，走得很慢。'];fx={inj:1,qi:4};bond(who.id,1)}note(who.id,won?'你贏過'+ta(who):ta(who)+'贏過你')}
 else if(id==='walk'){title='走訪'+s.n;p=[f(M('walk'))];const x=Q.c(.45)||W.n[s.m].id in m.rel?mkNpc(W,{s:s.id,rl:clamp(m.rl+Q.i(-1,1),0,7)}):W.n[s.m];who=x;bond(x.id,2);note(x.id,'在'+s.n+'認識');p.push(`你認識了${x.n}。${QUIRK[x.q].replace(/\{其\}/g,ta(x))}`,line(x,'hi'));fx={qi:3};S.meet=x.id}
 else if(id==='dig'){title=won?'遺書':'挖不到';who=null;p=[f(M(won?'dig':'nodig'))];if(won)ch.push(...learn(s.c,s.r,s.g));else fx=Q.c(.4)?{inj:1}:{luck:1}}
 else if(id==='bow'){title=s.n+'的晚上';who=null;p=[f(M('bow'))];fx={karma:-1,heart:Q.c(.5)?1:0,qi:3}}
 else if(id==='unite'){title=won?'坐同一桌':'翻桌';p=[f(M(won?'unite':'nounite'))];if(won){const o=kin(W,s).find(t=>!t.d&&m.arts.some(a=>a.c===t.c&&a.r===t.r));if(o){s.md=o.md=2;o.o=s.o;s.p=Math.min(10,s.p+1);o.p=Math.min(10,o.p+1);log(W,`${o.n}和${s.n}重新坐到同一張桌子上，牽線的是${m.n}。`,{s:s.id});Map_&&(Map_.dirty=1)}fx={fame:4,karma:-2,qi:16}}else fx={fame:-1,inj:1};who=null}
 else if(id==='chat'){const x=bond(q.id),old=q.pm&&!x.pm;title='找'+q.n;p=[f(M('chat')),line(q,x.v>=3?Q.p(['warm','busy']):x.v<0?'cold':'busy')];if(old){x.pm=1;p=[`${q.n}看了你很久，說你走路的樣子像一個認識的人。「叫${q.pm}。」`,'你說你不認識。兩個人都沒有再講話，茶續了三次。'];fx={heart:1,rel:3}}else{if(!x.ob){x.ob=1;p.push(`你聽明白了一件事：${fill(OBSESS[q.ob].d,{其:ta(q)})}`)}fx={rel:2,qi:3}}}
 else if(id==='gift'){title='送禮';m.stone-=Math.round(12*(1+m.rl*.7));p=[f(M('gift')),line(q,'warm')];fx={rel:3}}
 else if(id==='spar'){title='切磋';p=[line(q,won?'lose':'win')];fx=won?{rel:1,fame:1,qi:4}:{rel:2,qi:6};note(q.id,won?'切磋，你贏':'切磋，你輸')}
 else if(id==='swap'){title='交換讀法';p=[f(M('swap'))];const h=W.s[q.s];ch.push(...learn(h.c,h.r,h.g));fx={rel:1}}
 else if(id==='kill'){title=won?'帳清了':'帳沒清';if(won){p=[line(q,'lose'),`你把劍放下。${q.n}站著等了一會兒，確定你真的要走，才坐到地上。`];const x=bond(q.id);x.k='none';x.v=0;fx={fame:3,karma:-1};note(q.id,'你放過'+ta(q))}else{p=[line(q,'win'),'你跑掉的時候少了一隻鞋。'];fx={inj:2};if(Q.c(.12+.08*Math.max(0,q.rl-m.rl)))ch.dead=`死在${q.n}手上。`}}
 else if(id==='peace'){title=won?'喝完了':'酒潑了';if(won){const x=bond(q.id);x.k='none';x.v=2;p=[`酒喝到底，${q.n}說那年的事其實記不清楚了，只記得很生氣。`,line(q,'warm')];fx={karma:-2,heart:1};note(q.id,'和好')}else{p=[line(q,'cold'),'酒潑在地上，螞蟻很高興。'];fx={heart:1}}}
 else if(id==='vow'){title=won?'一起住':'再等等';p=[f(M(won?'vow':'novow'))];if(won){p.push(line(q,'love'));fx={mark:'mate',heart:1,life:3};note(q.id,'住在一起')}else fx={rel:1}}
 else if(id==='disc'){title=won?'收徒':'人家不肯';p=won?[f(M('disc'))]:[`${q.n}說要回去問家裡。家裡沒有人，那是一個客氣的說法。`];if(won){fx={mark:'disciple',fame:1};note(q.id,'拜你為師')}else fx={}}
 const chips=[...ch,...apply(fx,who)];return{title,p,chips,who,dead:ch.dead}}
function foundSchool(name){const W=S.w,m=S.me,h=place(m.loc),i=W.spare.length?W.spare.map((p,i)=>[Math.hypot(p[0]-h.x,p[1]-h.y),i]).sort((a,b)=>a[0]-b[0])[0][1]:-1,[x,y]=i>=0?W.spare.splice(i,1)[0]:[h.x+46,h.y+24],a=artsOf(m).reduce((a,b)=>b.g>a.g?b:a);const s={id:W.s.length,n:name,c:a.c,r:a.r,g:a.g,o:-1,x,y,p:3+Math.floor(m.rl/2),m:0,b:W.year,d:0,par:(W.s.find(t=>t.c===a.c&&t.r===a.r)||h).id,why:0,md:1,mine:1,pl:h.pl};if(W.s[s.par].c!==s.c)s.par=-1;W.s.push(s);const d=alive().find(p=>m.rel[p.id].k==='disciple');if(d){d.s=s.id;s.m=d.id}else{const p=newMaster(W,s);s.m=p.id;bond(p.id,3,'disciple').k='disciple';note(p.id,'第一個來的')}m.sch=s.id;m.loc=s.id;m.own=name;log(W,`${m.n}開了一家${name}，讀${CANON[a.c].n}。`,{s:s.id});Map_&&(Map_.dirty=1);return s}
