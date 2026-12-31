// ---------- 規則：主角、功法、好感、籤、差事、打仗 ----------
const SK_='wanjie2',MAXRL=5; // MAXRL：這一版寫到哪個境界（5＝煉虛），內容補上來就往上調
const META0=()=>({v:2,no:1,lives:0,graves:[],law:[],best:0,all:0,ms:[]});let META=META0();
const STAT={heart:'道心',luck:'機緣',bone:'根骨',charm:'風采',fame:'名聲',karma:'業',atk:'戰力'},FXN={qi:'氣',atk:'攻',def:'守',life:'壽',heart:'心',luck:'機',charm:'貌',sense:'察',heal:'癒'};
const NR=()=>RANKS[S.w.rank].l.length;
const EVS=[...EV_A,...EV_B,...EV_C],EVM=Object.fromEntries(EVS.map(e=>[e.id,e]));
const DUT=DUTY.map((d,i)=>({...d,id:'d'+i})),DUTM=Object.fromEntries(DUT.map(d=>[d.id,d]));
const MAINL=[...MAIN_X,...MAIN,...MAIN_B,...MAIN_C],MAINS=MAINL.filter(x=>!x.part).sort((a,b)=>a.id.slice(0,3)<b.id.slice(0,3)?-1:a.id.slice(0,3)>b.id.slice(0,3)?1:0),MAINM=Object.fromEntries(MAINL.map(x=>[x.id,x])),CUTL=[...CUTS,...CUTS_B,...CUTS_C];
for(const A of[ARC_A,ARC_B,ARC_C,ARC_D])for(const k in A)if(CASTM[k])CASTM[k].arc=A[k];
// 議事、權謀、當家、合作：官做到幾級才碰得到
const POLT={council:'議事',plot:'權謀',lead:'號令',pax:'會盟'},POL=[['council',COUNCIL,3],['plot',PLOT,2],['lead',LEAD,6],['pax',PAX,4]].flatMap(([ty,l,rk])=>l.map((x,i)=>({...x,id:ty[0]+i,ty,rk:x.rk??rk}))),POLM=Object.fromEntries(POL.map(x=>[x.id,x]));
const FATES=[...FATE_1,...FATE_2],FATM=Object.fromEntries(FATES.map(x=>[x.id,x]));
const spk=o=>[...new Set([...JSON.stringify(o).matchAll(/"s":"([ew]\d\d)"/g)].map(x=>x[1]))],spkOK=o=>spk(o).every(i=>{const p=castP(S.w,i);return p&&!p.d});

// ---------- 主角 ----------
// 八字照真的排：年柱、三月（辰月）、日柱隨機、時柱照五鼠遁
const gi=(s,b)=>((6*s-5*b)%60+60)%60;
const pillars=(y,r)=>{const yi=((y%60)+60)%60,d=r.i(0,59),h=r.i(0,11),ms=((yi%10%5)*2+4)%10,hs=((d%10%5)*2+h)%10;return[yi,gi(ms,4),d,gi(hs,h)]};
function newMe(o){const W=S.w,r=Q,live=W.s.filter(s=>!s.d&&s.cv===o.cv),b=W.year-16;
 const st={heart:r.i(3,6),luck:r.i(3,6),bone:r.i(3,6),charm:r.i(3,6),fame:0,karma:0},weak=[...live].sort((a,b)=>a.p-b.p).slice(0,Math.ceil(live.length*.6));
 S.me={n:o.n,sx:o.sx,lk:o.lk,cv:o.cv,bt:o.bt,b,z:pillars(b,r),st,stone:W.law.includes('rich')?60:r.i(4,14),lifep:W.law.includes('long')?25:0,rl:0,qi:0,inj:0,loc:r.p(weak).id,sch:-1,og:-1,pos:0,merit:0,arts:[],main:-1,rel:{},cnt:{},once:[],seen:[],pk:[],tr:[],dd_:0,pd:[],fd:[],ft:null,fl:{['c_'+o.cv]:1,b_nohome:['yao','gu','abbey','zhi','witch'].includes(o.bt)?1:0,b_nofather:['smith','noble','huan'].includes(o.bt)?0:1},arc:{},dd:[],md:[],cu:[],av:o.av,log:[],tn:0,rs:0,sv:0,fought:0,note:''};
 for(const p of castP(W,'e12')?[castP(W,'e12')]:[])p.sx='m';return S.me}
const place=id=>S.w.s[id];
const org=()=>S.me&&S.me.og>=0&&S.w.o[S.me.og]&&!S.w.o[S.me.og].d?S.w.o[S.me.og]:null;
const artsOf=(m,c=m.main)=>m.arts.filter(a=>a.c===c);
const ever=c=>new Set(S.w.s.filter(s=>s.c===c).map(s=>s.r)).size;
const grade=m=>{const l=artsOf(m);return l.length?Math.max(...l.map(a=>a.g)):0};
const whole=m=>m.main>=0&&S.w.s.every(s=>s.c!==m.main||m.arts.some(a=>a.c===s.c&&a.r===s.r));
const capOf=m=>{const l=artsOf(m);if(!l.length)return 0;return clamp(Math.round(1.6+grade(m)/(NR()-1)*2+(l.length-1)*1.35+(whole(m)?1:0)),1,9)};
const has=(m,p)=>m.pk.includes(p);
const artSum=(m,k)=>artsOf(m).reduce((a,x)=>a+(art(x.c,x.r).fx[k]||0),0);
const lifeMax=m=>Math.round(LIFE[m.rl]*(1+(m.lifep+(has(m,'long')?15:0)+Math.min(24,artSum(m,'life')*3))/100));
const myAge=m=>S.w.year-m.b;
const statV=(m,k)=>{const s=m.st;if(k==='atk')return 4+s.bone*.25+artSum(m,'atk')*.45+artSum(m,'def')*.2+grade(m)/(NR()-1)*1.4-m.inj*.6;if(k==='fame')return clamp(3+s.fame*.3,1,12);if(k==='karma')return clamp(6-s.karma*.5,0,10);return s[k]+Math.min(2.5,Math.max(0,artSum(m,k))*.4)};
function chance(by,d,o={}){const m=S.me;let p=.5+(statV(m,by)-d)*.1-m.inj*.02-m.rl*.02;if(o.who&&by==='atk')p-=(o.who.rl-m.rl)*.12;if(o.trial)p+=(has(m,'storm')?.1:0)+(S.w.law.includes('mild')?.1:0)-m.rl*.04;return clamp(p+(o.plus||0),.05,.95)}
const oddW=p=>p>=.82?'很有把握':p>=.64?'多半能成':p>=.45?'一半一半':p>=.28?'不太有把握':'很危險';
const gainOf=m=>{const l=artsOf(m);return Math.max(1,(l.length?5+Math.min(6,artSum(m,'qi')*.8)+grade(m)/(NR()-1)*2.5+(l.length-1)*.8:2.5)+m.st.bone*.35+(m.sch>=0?1:0)+(has(m,'root')?3:0)-m.inj*1.4)};
const bond=(id,v=0,k)=>{const R=S.me.rel,x=R[id]||(R[id]={v:has(S.me,'thread')?2:0,k:'none',t:[]});x.v=clamp(x.v+v,-10,10);if(k)x.k=k;if(x.k==='none'){if(x.v>=4)x.k='friend';if(x.v<=-5)x.k='foe'}return x};
const note=(id,t)=>{const x=bond(id);x.t.push([S.w.year,t]);if(x.t.length>8)x.t.shift()};
const MARK={friend:'朋友',lover:'相好',mate:'道侶',foe:'仇人',master:'師父',disciple:'徒弟',child:'孩子',kin:'家人',none:'認識'};
const alive=()=>Object.keys(S.me.rel).map(i=>S.w.n[i]).filter(p=>p&&!p.d);
const kindK=o=>KIND[o.k]||null,rankName=(o,p)=>kindK(o)?.rank[p]||'';
const NEED=[0,18,42,80,130,200,300],RLN=[0,0,1,2,3,4,5];

// ---------- 代字 ----------
let CX=null;
const mkCtx=()=>{const W=S.w,m=S.me,o=org(),c={fo:-1,nb:-1};if(!m||m.loc===undefined)return{...c,國:'這一帶',敵:'對面',鄰:'隔壁',地:'此地',派:'本門'};
 if(o){const e=enemies(W,o),n=nbrs(W,o),f=e[0]||[...n.slice(0,6)].sort((a,b)=>hate(o,b)-hate(o,a))[0],b=n.find(b=>b.cv===o.cv&&b!==f)||f;if(f)c.fo=f.id;if(b)c.nb=b.id}
 else{const t=tops(W,m.cv);if(t[0])c.fo=t[0].id;if(t[1])c.nb=t[1].id}
 return{...c,國:o?o.n:'這一帶',敵:c.fo>=0?W.o[c.fo].n:'對面',鄰:c.nb>=0?W.o[c.nb].n:'隔壁',地:place(m.loc).pl||place(m.loc).n,派:m.sch>=0?place(m.sch).n:'本門'}};
const sub=(s,p,x)=>{const m=S&&S.me,W=S&&S.w,c=CX||(S?mkCtx():{});return fill(String(s),{年:W?cn(W.year):'',...c,我:m&&m.n?m.n:'那個人',他:m&&m.sx==='f'?'她':'他',人:p?p.n:'那人',其:p?ta(p):'他',...(p&&p.s>=0&&W.s[p.s]?{派:W.s[p.s].n}:{}),...x})};
// 旗標；k_e12 這種是「跟這個人交情好，而且他還活著」
const flag=k=>{if(/^k_[ew]\d\d$/.test(k)){const p=castP(S.w,k.slice(2));return!!(p&&!p.d&&S.me.rel[p.id]&&S.me.rel[p.id].v>=3)}if(/^a_[ew]\d\d$/.test(k))return(S.me.arc[k.slice(2)]||0)>0;if(/^[ew]\d\d_dead$/.test(k)&&castP(S.w,k.slice(0,3))?.d)return true;if(/^md_m\d\d$/.test(k))return S.me.md.includes(k.slice(3));if(/^z_\d$/.test(k))return((CX&&CX.pz)||0)>=+k[2];return!!S.me.fl[k]};
const okIf=o=>(!o.if||[].concat(o.if).every(flag))&&(!o.not||![].concat(o.not).some(flag));

// ---------- 功法 ----------
function learn(c,r,g){const m=S.me,x=art(c,r),C=CANON[c];if(m.arts.some(a=>a.c===c&&a.r===r)){m.qi=clamp(m.qi+6,0,100);return[['這一派的講法早就學過，修為 +6','']]}m.arts.push({c,r,g});const o=[[`學到《${C.n}》${x.pa}的「${x.n}」，${rankN(S.w,g)}`,'big'],[`絕招：${x.mv}（${x.a}攻，${x.g}守）`,'']];if(m.main<0){m.main=c}else if(c===m.main){const n=artsOf(m).length;o.push([`同一部經，第${cn(n)}派的講法。能走到${realm(Math.min(capOf(m),9),m.cv)}`,'big']);if(whole(m))o.push(['天下還在講這部經的，全都學齊了','big'])}return o}
const srcSchool=(m,k,p)=>{const W=S.w,no=s=>!m.arts.some(a=>a.c===s.c&&a.r===s.r),here=place(m.loc);if(k==='kin'&&m.main>=0){const l=W.s.filter(s=>s.c===m.main&&no(s));if(l.length)return Q.p(l)}if(k==='ruin'){const l=W.s.filter(s=>s.d&&no(s));if(l.length)return l.find(s=>s.c===m.main)||near2(W,here,1,s=>s.d&&no(s))[0]}if(p&&p.s>=0&&W.s[p.s]&&no(W.s[p.s]))return W.s[p.s];return(no(here)&&here)||near2(W,here,1,s=>no(s)&&s.cv===m.cv)[0]};

// ---------- 效果 ----------
const SVN=['','救了一個人','救了一村的人','救了一城的人','救了一支軍隊','救了一國的人'],SVV=[0,1,30,400,3000,20000];
function apply(f,p){const m=S.me,W=S.w,o=[],g=org(),c=CX||mkCtx();if(!f)return o;const sg=v=>v>0?'+'+v:v,W3=v=>Math.abs(v)>14?'大':'';
 for(let[k,v]of Object.entries(f)){
  if(k==='flag'){for(const x of[].concat(v))m.fl[x]=W.year||1}
  else if(k==='qi'){if(v>5)v=Math.round(v*.85);m.qi=clamp(m.qi+v,0,100);o.push([`修為 ${sg(v)}`,v<0?'bad':''])}
  else if(k==='life'){m.lifep+=v;o.push([`壽元 ${sg(Math.round(LIFE[m.rl]*v/100)||Math.sign(v))} 年`,v<0?'bad':''])}
  else if(k==='stone'){v=Math.round(v*(1+m.rl*.7)*(v>0&&has(m,'coin')?1.5:1)*(v>0&&W.law.includes('rich')?1.4:1));if(v<0)v=-Math.min(m.stone,-v);if(v){m.stone+=v;o.push([`${m.cv==='w'?'銀幣':'靈石'} ${sg(v)}`,v<0?'bad':''])}}
  else if(k==='inj'){v=Math.max(0,v-(has(m,'skin')?1:0));if(v){m.inj=Math.min(6,m.inj+v);o.push([v>1?'重傷':'受傷','bad'])}}
  else if(k==='heal'){if(m.inj){m.inj=Math.max(0,m.inj-(m.inj>3?2:1));o.push(['傷好了一些',''])}}
  else if(k==='rl'){if(m.rl>0){m.rl--;m.qi=60;o.push([`跌回${realm(m.rl,m.cv)}`,'bad'])}}
  else if(k in m.st){if(v>0&&k!=='fame'&&k!=='karma'&&m.st[k]>=7&&!Q.c(clamp(1-(m.st[k]-6)*.18,.05,1))){m.qi=clamp(m.qi+2,0,100);o.push(['修為 +2','']);continue}m.st[k]=clamp(m.st[k]+v,k==='fame'?-15:0,k==='fame'?40:12);o.push([`${STAT[k]} ${sg(v)}`,(k==='karma')===(v>0)?'bad':''])}
  else if(k==='merit'){if(g){m.merit=Math.max(0,m.merit+v);o.push([`功勞 ${sg(v)}`,v<0?'bad':''])}}
  else if(k==='post'){if(g){if(v===-9){m.pos=0;m.merit=0;o.push([`被${g.n}革了職`,'bad'])}else if(v<0){m.pos=Math.max(0,m.pos-1);m.merit=NEED[m.pos];o.push([`降為${rankName(g,m.pos)}`,'bad'])}else{m.merit=Math.max(m.merit,NEED[Math.min(6,m.pos+1)]);m.push=1}}}
  else if(k==='out'){if(m.sch>=0||g){m.sch=-1;m.og=-1;m.pos=0;m.merit=0;o.push([`離開了${g?g.n:'山門'}`,'bad'])}}
  else if(k==='crown'){if(g&&v){m.pos=6;const l=W.n[g.ld];if(l)l.pos=2;g.ld=-9;o.push([`坐上${g.n}${kindK(g)?.seat||''}的位子`,'big'])}}
  else if(k==='army'||k==='gold'||k==='mo'){if(g){g[k]=clamp(g[k]+v,0,100);o.push([`${g.n}${{army:'兵力',gold:'庫房',mo:'人心'}[k]}${v>0?W3(v)+'漲':W3(v)+'跌'}`,v<0?'bad':''])}}
  else if(k==='grudge'){const b=W.o[c.fo];if(g&&b&&!b.d){grudge(W,g,b,2);o.push([`${g.n}和${b.n}結怨`,'bad'])}}
  else if(k==='truce'){const b=W.o[c.fo];if(g&&b){const w=warOf(W,g,b);if(w)endWar(W,w,'peace');else grudge(W,g,b,-3);o.push([`${g.n}和${b.n}停戰`,'big'])}}
  else if(k==='war'){const b=W.o[c.fo];if(g&&b&&startWar(W,g,b))o.push([`${g.n}向${b.n}開戰`,'bad'])}
  else if(k==='kalpa'){kp(W,v);o.push([v>0?'劫運重了':'劫運輕了',v>0?'bad':''])}
  else if(k==='save'){m.sv+=SVV[v]||1;W.sv+=SVV[v]||1;o.push([SVN[v]||SVN[1],'big'])}
  else if(k==='rel'&&p){bond(p.id,v);o.push([`${p.n}${v>2?'把這件事放在心上':v>0?'對'+sub('{他}')+'好了一點':v<-2?'恨上了'+sub('{他}'):'心裡不太痛快'}`,v<0?'bad':''])}
  else if(k==='mark'&&p){const x=bond(p.id,v==='foe'?-4:v==='lover'||v==='mate'?3:v==='none'?0:2,v);x.k=v;if(v==='none')x.v=Math.min(x.v,3);o.push([v==='none'?`和${p.n}到此為止`:`${p.n}：${MARK[v]}`,v==='foe'?'bad':'big'])}
  else if(k==='npc'&&p){if(v==='dead'){slay(W,p,'死了',1);bond(p.id);o.push([`${p.n}死了`,'bad'])}else if(v==='up'){p.rl=Math.min(8,p.rl+1);o.push([`${p.n}到了${realm(p.rl,p.cv)}`,''])}else o.push([`${p.n}受了傷`,'bad'])}
  else if(k==='get'){const s=srcSchool(m,v,p);if(s)o.push(...learn(s.c,s.r,s.g))}}
 return o}

// ---------- 籤 ----------
const lovable=p=>{const m=S.me,x=m.rel[p.id];return ageOf(S.w,p)>=20&&(m.lk==='a'||p.sx===m.lk)&&!(x&&['child','disciple','master','foe'].includes(x.k))&&!(p.cast&&!CASTM[p.cast].love)};
const byMark=(w,L)=>{const l=byMark_(w,L),q=l.filter(p=>!p.cast);return q.length||!['lover','mate'].includes(w)?q:l};
const byMark_=(w,L)=>alive().filter(p=>{const t=S.me.rel[p.id].k;return(w==='lover'?t==='lover'||(!L&&t==='mate'):t===w)&&(!L||lovable(p)||t==='lover'||t==='mate')});
function stranger(L,d=0){const m=S.me,W=S.w,h=place(m.loc),s=Q.c(.75)?Q.p([h,...near2(W,h,7,x=>!x.d&&x.cv===h.cv)].filter(x=>!x.d)):null,sx=L&&(m.lk==='m'||m.lk==='f')?m.lk:undefined,rl=clamp(m.rl+d+Q.w([-1,0,1],(_,i)=>[2,4,1.5][i]),0,8),p=mkNpc(W,{s:s?s.id:-1,cv:h.cv,rl,sx,yao:h.cv==='e'&&Q.c(W.law.includes('wild')?.3:.06)});if(ageOf(W,p)<20)p.b=W.year-Q.i(20,32);return p}
const needS=e=>JSON.stringify(e).includes('{派}');
const REL7=['friend','lover','mate','foe','master','disciple','child'];
function pickOne(e){const m=S.me,W=S.w,w=e.who,L=e.k==='love';if(!w)return null;if(w==='child'&&e.k!=='foe'){const l=byMark('child');if(!l.length)return mkNpc(W,{age:1,rl:0,s:-1,cv:m.cv});return Q.p(l)}if(REL7.includes(w))return Q.p(byMark(w,L))||null;if(w==='stranger')return stranger(L);
 const d=w==='strong'?1:-1,near=[place(m.loc),...near2(W,place(m.loc),6,s=>!s.d&&s.cv===m.cv)].filter(s=>!s.d).map(s=>W.n[s.m]).filter(p=>p&&!p.d),kn=e.newp?[]:alive().filter(p=>m.rel[p.id].k!=='foe'&&!p.cast);let l=[...kn,...kn,...(e.newp?near.filter(p=>!m.rel[p.id]):near)].filter(p=>!p.cast).filter(p=>d>0?p.rl>m.rl:p.rl<m.rl||(m.rl===0&&p.rl===0));if(L)l=l.filter(lovable);return Q.p(l)||stranger(L,d)}
function pickWho(e){for(let i=0;i<8;i++){const p=pickOne(e);if(!p||!needS(e)||(p.s>=0&&S.w.s[p.s]&&!S.w.s[p.s].d))return p}return null}
function canEv(e){const m=S.me;if(e.cross?(place(m.loc)?.cv===m.cv||e.civ&&e.civ!=='any'&&e.civ!==m.cv):e.civ&&e.civ!=='any'&&e.civ!==(place(m.loc)?.cv||m.cv))return false;if(e.r&&(m.rl<e.r[0]||m.rl>e.r[1]))return false;if(e.age&&(myAge(m)<e.age[0]||myAge(m)>e.age[1]))return false;if(e.og&&!e.og.includes(org()?.k))return false;if(e.pos&&m.og>=0&&(m.pos<e.pos[0]||m.pos>e.pos[1]))return false;if(e.if&&m.once.includes(e.id)||e.once&&m.once.slice(-28).includes(e.id))return false;if(!okIf(e))return false;if(e.k==='love'&&(myAge(m)<18||m.lk==='n'))return false;if(REL7.includes(e.who)&&e.who!=='child'&&!byMark(e.who,e.k==='love').length)return false;if(m.og<0&&/\{國\}|"merit"|"army"/.test(JSON.stringify(e)))return false;return true}
const NO6=new Set(['外圈的陣','一戶一頭豬']);
const nextPol=()=>{const m=S.me,o=org();if(!o||m.pos<2)return null;const l=POL.filter(x=>x.rk<=m.pos&&!(x.ty==='plot'&&(m.pos>5||m.pd.includes(x.id)))&&!(m.pos>5&&NO6.has(x.t))&&(x.k===o.k||x.k==='any'||x.k===o.cv)&&!m.pd.slice(-24).includes(x.id)&&okIf(x)&&spkOK(x));return l.length?Q.w(l,x=>(x.if?5:1)*(x.k===o.k?2:1)*(m.pd.includes(x.id)?.1:1)):null};
const lotN=()=>3+(has(S.me,'more')?1:0)+(S.w.law.includes('lot')?1:0);
const nextDuty=()=>{const m=S.me,o=org();return o&&DUT.find(d=>d.k===o.k&&(d.lv||0)<=m.pos&&!m.dd.includes(d.id)&&okIf(d))};
// 人物線：這個人現在走到第幾幕，條件夠不夠
const arcNext=c=>{const m=S.me,p=castP(S.w,c.id);if(!p||p.d||!c.arc)return null;if(p.pm&&ECHO[c.id]){if(m.arc[c.id]||m.rel[p.id]||m.arcy&&m.arcy[c.id]===S.w.year)return null;return{c,a:{...ECHO[c.id],echo:1},p,i:0}}if(c.id==='e18'&&!m.md.includes('m02'))return null;const i=m.arc[c.id]||0,a=c.arc[i];if(!a)return null;const v=m.rel[p.id]?.v||0;if(i>0||a.rel>0){if(v<(a.rel??-9))return null}if(a.max!==undefined&&v>a.max)return null;if((a.rl||0)>m.rl||!okIf(a))return null;if(m.arcy&&m.arcy[c.id]===S.w.year)return null;return{c,a,p,i}};
const FIRST={e:'e12',w:'w11'}; // 入門頭一年一定先遇到的人
const arcPool=()=>{const m=S.me,cv=place(m.loc).cv;return CAST.filter(c=>c.civ===cv||c.org==='none'&&S.me.rl>0||m.rel[castP(S.w,c.id)?.id]).map(arcNext).filter(Boolean)};
function roll(){const m=S.me,W=S.w,god=TEN(m.z[2]%10,W.year),w=GODS[god].w,ok=EVS.filter(canEv),base={cult:1.4,lazy:.9,acc:.9,luck:1.3,bless:.8,love:1,feast:.8,duel:.9,foe:.7,world:1.1},out=[];
 const du=nextDuty();if(du&&Q.c(m.dd.length?.6:.9))out.push({k:'duty',e:du.id,w:0});
 const po=nextPol();if(po&&Q.c(du?.35:.65))out.push({k:'pol',e:po.id,w:0});
 const ar=arcPool();if(ar.length&&Q.c(m.tn<1?.3:.6)){const x=Q.w(ar,x=>x.a.echo?6:x.i?3+(m.rel[x.p.id]?.v||0)*.3:x.p.og===m.og?1.6:1);out.push({k:'cast',e:x.c.id,w:x.p.id})}
 const cats=Object.keys(base).filter(k=>ok.some(e=>e.k===k)),back=ok.filter(e=>e.if);
 if(back.length&&Q.c(.7)){const e=Q.p(back),p=pickWho(e);if(!e.who||p){out.push({e:e.id,k:e.k,w:p?p.id:0});cats.splice(cats.indexOf(e.k),1)}}
 for(let g=0;out.length<lotN()&&cats.length&&g<20;g++){const k=Q.w(cats,c=>base[c]*(w[c]||1));cats.splice(cats.indexOf(k),1);const e=Q.w(ok.filter(x=>x.k===k&&!x.if),x=>m.seen.includes(x.id)?.0005:1);if(!e)continue;const p=pickWho(e);if(e.who&&!p)continue;out.push({e:e.id,k,w:p?p.id:0})}
 S.lots=Q.sh(out)}
// 沒抽的籤落到別人頭上
function others(lots){const W=S.w,o=[];for(const l of lots){if(!FALL[l.k]||Q.c(.35)||o.length>1)continue;const kn=alive().filter(p=>!['mate','child'].includes(S.me.rel[p.id].k)&&!p.cast);let p=Q.c(.45)&&kn.length?Q.p(kn):l.w&&!W.n[l.w]?.cast?W.n[l.w]:null;if(!p||p.d){const s=Q.p(W.s.filter(s=>!s.d&&s.cv===S.me.cv));p=W.n[s.m]}if(!p||p.d||p.cast)continue;const[t0,x]=Q.f(FALL[l.k]),t=p.cv==='w'?west(t0):t0;if(x==='dead')slay(W,p,'');if(x==='up'&&p.rl<8)p.rl++;const s=p.s>=0&&W.s[p.s]?W.s[p.s].n+'的':'',tx=fill(t,{人:s+p.n,其:ta(p),他:sub('{他}'),我:S.me.n});o.push(tx);log(W,tx,{p:p.id})}return o}

// ---------- 時間往前走 ----------
function pass(m){const W=S.w,[a,b]=STEP[m.rl],y=Q.i(a,b),y0=W.year,og0=org(),n=clamp(Math.round(y/4)+1,1,7),seen=new Set(W.log);
 for(let i=0,l=y;i<n;i++){const d=Math.max(l>0?1:0,Math.round(l/(n-i)));W.year+=d;l-=d;worldStep(W);autoWars(W,i===n-1&&org()?warOf(W,org()):null);if(Q.c(.6))castNews(W)}people(W,y);
 m.qi=clamp(m.qi+Math.round(gainOf(m)*(y>2?1.6:1)),0,100);if(m.inj&&Q.c(.45+artSum(m,'heal')*.1))m.inj--;m.tn++;
 // 山門換了主人，主角也跟著換
 if(m.sch>=0&&place(m.sch).d)m.sch=-1;if(m.sch>=0){const r=rootId(W,place(m.sch)),o=W.o[r];if(o&&!o.d&&r!==m.og){const old=W.o[m.og];const ps=m.pos;m.og=r;if(old&&!old.d&&og0===old)m.mv={o:old.id,pos:ps,mr:m.merit};else m.note=`${place(m.sch).n}改投${o.n}，${sub('{他}')}在${old?old.n:'舊主'}那邊的職位不算數了。`;m.pos=0;m.merit=0}}if(m.og>=0&&(!W.o[m.og]||W.o[m.og].d))m.og=-1;
 m.pay=0;if(m.og>=0&&W.o[m.og]&&!m.mv){m.pay=Math.round((2+m.pos*2.5)*(1+m.rl*.7)*(has(m,'coin')?1.5:1));m.stone+=m.pay}
 for(const p of Object.keys(m.rel).map(i=>W.n[i]))if(p&&p.d&&p.d>y0){const x=m.rel[p.id];if(!x.ls){x.ls=1;if(!p.cast&&(p.why==='壽盡'||!p.why)&&(x.v>=4||['master','mate','lover','disciple','child','foe'].includes(x.k)))(m.loss=m.loss||[]).push(p.id)}}
 const nw=W.log.filter(x=>!seen.has(x)),score=x=>((x.o||[]).includes(m.og)&&m.og>=0?8:0)+(x.s===m.sch&&m.sch>=0?6:0)+(x.p&&m.rel[x.p]?6:0)+(x.k==='cast'?2.5:0)+(x.k==='war'?2:0)+(x.k==='scar'?4:0)+Q()*2;S.news=[...nw].sort((a,b)=>score(b)-score(a)).slice(0,4);
 for(const p of alive())if(!p.cast&&Q.c(.08)&&S.news.length<5){S.news.push({t:fill(cvw(p,Q.f(DRIVE[OBSESS[p.ob].drive])),{人:p.n,其:ta(p),他:sub('{他}'),我:m.n})});break}
 return y}
// 要不要上戰場
function callUp(){const m=S.me,W=S.w,o=org();if(!o||m.tn<4)return null;let w=warOf(W,o);const must=!m.fought&&m.tn>=6;if(!w&&must){const l=nbrs(W,o).slice(0,5),b=[...l].sort((a,b)=>hate(o,b)-hate(o,a))[0];if(b){o.tr[b.id]=b.tr[o.id]=0;w=startWar(W,o,b)}}
 if(!w)return null;if(o.army<14)o.army+=12;return must||Q.c(m.fought&&S.w.year-m.fought<4?.25:.45)?w:null}

// ---------- 動手 ----------
// 八種攻、八種守：每種攻破兩種守，也被兩種守剋
const BEATS={劍:'樹城',火:'樹鱗',雷:'鐘鱗',水:'城誓',山:'鏡鐘',音:'鏡命',影:'空命',光:'空誓'},STOPS={劍:'鐘空',火:'城命',雷:'樹空',水:'鱗鐘',山:'城命',音:'鱗誓',影:'誓鏡',光:'鏡樹'};
const adv=(a,g)=>BEATS[a].includes(g)?1:STOPS[a].includes(g)?-1:0;
const move=(c,r,g)=>{const x=art(c,r);return{n:x.mv,pa:x.pa,c,r,a:x.a,g:x.g,act:x.act,pw:1+g/(NR()-1)*2}};
const BARE=[{n:'拳腳',a:'山',g:'命',pw:0,act:null}];
const myMoves=()=>{const l=S.me.arts.map(a=>move(a.c,a.r,a.g));return l.length?l:BARE};
const hisMoves=p=>{const W=S.w,l=[];if(p.s>=0&&W.s[p.s]&&!p.cast){const s=W.s[p.s];l.push(move(s.c,s.r,s.g))}l.push({n:ATK[p.at].n,a:p.at,g:p.de,pw:1+Math.min(2,p.rl*.4),act:null});return l};
function clash(a,b,p){const m=S.me,s=(adv(a.a,b.g)-adv(b.a,a.g))*1.5+(a.pw-b.pw)*.7+(m.rl-p.rl)*1.4+(statV(m,'atk')-5)*.3+(Q()*3-1.5);return s>.5?1:s<-.5?-1:0}

// ---------- 自己安排 ----------
const costOf=s=>Math.round((18+s.g/(NR()-1)*46)*(1+S.me.rl*.7));
const money=()=>S.me.cv==='w'?'銀幣':'靈石';
function placeActs(s){const m=S.me,W=S.w,own=m.arts.some(a=>a.c===s.c&&a.r===s.r),mn=W.n[s.m],l=[],kn=s.c===m.main,far=s.cv!==m.cv;
 if(s.d){if(!own)l.push({id:'dig',l:'挖他們留下的抄本',by:'luck',d:4});l.push({id:'bow',l:'替他們上一炷香'});return l}
 if(m.sch!==s.id&&!far)l.push({id:'join',l:m.sch>=0?'改投他們門下':'拜入門下',by:m.st.bone>m.st.charm?'bone':'charm',d:3+Math.round(s.p*.3)});
 if(!own){const c=costOf(s);l.push({id:'buy',l:`花 ${c} ${money()}換抄本`,off:m.stone<c?`只有 ${m.stone}`:''});if(kn)l.push({id:'beg',l:'說兩家讀同一部經，求教',by:'charm',d:6-s.md,plus:has(m,'kin')?.2:0});if(mn&&!far)l.push({id:'fight',l:`找${mn.n}討教`,duel:s.m});l.push({id:'steal',l:'半夜去偷抄',by:'luck',d:5+Math.round(s.p*.25)})}
 l.push({id:'walk',l:s.id===m.loc?'到處走走，認識人':'去一趟，認識人'});return l}
function manActs(p){const m=S.me,x=m.rel[p.id]||{v:0,k:'none'},l=[];if(p.d)return l;if(x.k==='foe'){l.push({id:'kill',l:'去找'+ta(p)+'算帳',duel:p.id});l.push({id:'peace',l:'帶酒上門講和',by:'heart',d:6});return l}
 l.push({id:'chat',l:'去找'+ta(p)+'說說話'});l.push({id:'spar',l:'找'+ta(p)+'切磋',duel:p.id});const s=p.s>=0&&S.w.s[p.s],his=s&&!m.arts.some(a=>a.c===s.c&&a.r===s.r);if(m.arts.length&&his&&x.v>=4)l.push({id:'swap',l:'拿自己的功法跟'+ta(p)+'換'});const g=Math.round(12*(1+m.rl*.7));l.push({id:'gift',l:`送 ${g} ${money()}`,off:m.stone<g?`只有 ${m.stone}`:''});
 if(x.k==='lover'&&myAge(m)>=18&&ageOf(S.w,p)>=20&&!alive().some(q=>m.rel[q.id].k==='mate'))l.push({id:'vow',l:'問'+ta(p)+'願不願意成親',by:'charm',d:8-Math.round(x.v*.4)});if(p.rl<m.rl-1&&x.v>=1&&!p.cast&&!['disciple','lover','mate','child','master'].includes(x.k))l.push({id:'disc',l:'收'+ta(p)+'做徒弟',by:'fame',d:4});return l}
const line=(p,k)=>`${p.n}：「${say(p,k)}」`;
const M0=t=>place(S.me.loc).cv==='w'?west(t):t;
function doAct(id,t,won){const m=S.me,W=S.w,M=k=>place(m.loc).cv==='w'?west(Q.f(MSG[k])):Q.f(MSG[k]);let p=[],fx={},who=null,title='';const s=t&&typeof t==='object'&&'c'in t?t:null,q=s?null:t;
 if(s)m.loc=s.id;if(s&&!s.d)who=W.n[s.m];if(q){who=q;if(q.s>=0&&W.s[q.s]&&!W.s[q.s].d)m.loc=q.s}const f=x=>sub(x,who,s?{派:s.n}:{}),ch=[];
 if(id==='sit'){title='閉關';p=[f(M0(Q.f(SIT[m.rl<2?0:m.rl<5?1:2])))];fx=m.inj?{qi:5,heal:1}:{qi:9};who=null}
 else if(id==='join'){title=won?`拜入${s.n}`:`${s.n}不收`;p=[f(M(won?'join':'nojoin'))];if(won){enter(s);p.push(line(who,'hi'));ch.push([`入了${s.n}`,'big'],...learn(s.c,s.r,s.g))}else fx={qi:3,bone:Q.c(.5)?1:0}}
 else if(id==='buy'){title='換抄本';m.stone-=costOf(s);p=[f(M('buy'))];ch.push(...learn(s.c,s.r,s.g))}
 else if(id==='beg'){title=won?'同一部經':'不認這門親';p=[f(M(won?'beg':'nobeg'))];if(won){s.md=Math.min(2,s.md+1);bond(who.id,2);ch.push(...learn(s.c,s.r,s.g))}else{s.md--;p.push(`「${art(s.c,s.r).ag.replace(/^「|」$/g,'')}」`);fx={heart:Q.c(.4)?1:0}}}
 else if(id==='steal'){title=won?'抄到手了':'被逮個正著';p=[f(M(won?'steal':'nosteal'))];if(won){fx={karma:1};ch.push(...learn(s.c,s.r,s.g))}else{fx={inj:1,fame:-1,karma:1};bond(who.id,-4);p.push(line(who,'cold'))}}
 else if(id==='fight'){title='討教';if(won){p=[line(who,'lose'),f('{人}說話算話，把抄本拿出來，讓{我}在廊下抄了一夜。')];fx={fame:2};bond(who.id,-1);ch.push(...learn(s.c,s.r,s.g))}else{p=[line(who,'win'),f('{我}扶著山門站了一會兒，等腿不抖了才下山。')];fx={inj:1,qi:4};bond(who.id,1)}note(who.id,won?'討教，'+m.n+'贏':'討教，'+m.n+'輸')}
 else if(id==='walk'){title='走訪'+s.n;p=[f(M('walk'))];const x=Q.c(.5)||W.n[s.m].id in m.rel?mkNpc(W,{s:s.id,rl:clamp(m.rl+Q.i(-1,1),0,7)}):W.n[s.m];if(ageOf(W,x)<18)x.b=W.year-Q.i(18,26);who=x;bond(x.id,2);note(x.id,'在'+s.n+'認識');p.push(`在這裡認識了${x.n}。${bare(fill(QUIRK[x.q],{其:ta(x),人:x.n}))}`,line(x,'hi'));fx={qi:3}}
 else if(id==='dig'){title=won?'抄本':'什麼也沒有';who=null;p=[f(M(won?'dig':'nodig'))];if(won)ch.push(...learn(s.c,s.r,s.g));else fx=Q.c(.4)?{inj:1}:{luck:1}}
 else if(id==='bow'){title=s.n+'舊址';who=null;p=[f(M('bow'))];fx={karma:-1,qi:3}}
 else if(id==='chat'){const x=bond(q.id);title='找'+q.n;p=[f(M('chat')),line(q,x.v>=3?Q.p(['warm','busy']):x.v<0?'cold':'busy')];if(q.mem&&!x.pm&&x.v>=3){x.pm=1;p.push(line(q,'mem'));fx={rel:3}}else{if(!q.cast&&!x.ob){x.ob=1;p.push(`${q.n}說起自己的事：${fill(OBSESS[q.ob].d,{其:ta(q),人:q.n})}`)}fx={rel:2,qi:3}}}
 else if(id==='gift'){title='送禮';m.stone-=Math.round(12*(1+m.rl*.7));p=[f(M('gift')),line(q,'warm')];fx={rel:3}}
 else if(id==='spar'){title='切磋';p=[line(q,won?'lose':'win')];fx=won?{rel:1,fame:1,qi:4}:{rel:2,qi:6};note(q.id,won?'切磋，'+m.n+'贏':'切磋，'+m.n+'輸')}
 else if(id==='swap'){title='換功法';p=[f(M('swap'))];const h=W.s[q.s];ch.push(...learn(h.c,h.r,h.g));fx={rel:1}}
 else if(id==='kill'){title=won?'帳清了':'沒打過';if(won){p=[line(q,'lose'),f('{我}收了手。{人}坐在地上喘氣，等{他}走遠了才爬起來。')];const x=bond(q.id);x.k='none';x.v=0;fx={fame:3,karma:-1};note(q.id,m.n+'放過'+ta(q))}else{p=[line(q,'win'),f('{我}跳進河裡才逃掉，兵器也丟了。')];fx={inj:2};if(Q.c(.1+.08*Math.max(0,q.rl-m.rl)))ch.dead=`死在${q.n}手上`}}
 else if(id==='peace'){title=won?'講和':'酒潑了';if(won){const x=bond(q.id);x.k='none';x.v=2;p=[f('{人}看了看酒，又看了看{我}，側身讓{他}進門。兩個人喝到後半夜，把當年的事一件一件說開了。'),line(q,'warm')];fx={karma:-2,heart:1};note(q.id,'和好')}else{p=[line(q,'cold'),f('{人}把酒接過去，全倒在門檻上。')];fx={heart:1}}}
 else if(id==='vow'){title=won?'成親':'再等等';p=[f(M(won?'vow':'novow'))];if(won){p.push(line(q,'love'));fx={mark:'mate',heart:1,life:3};note(q.id,'成親')}else fx={rel:1}}
 else if(id==='disc'){title=won?'收徒':'人家不肯';p=[won?f(M('disc')):f('{人}很客氣，說家裡已經替{其}找好了師父。')];if(won){fx={mark:'disciple',fame:1};note(q.id,'拜'+m.n+'為師')}}
 const chips=[...ch,...apply(fx,who)];return{title,p,chips,who,dead:ch.dead}}
function enter(s){const m=S.me,W=S.w,r=rootId(W,s);m.sch=s.id;m.loc=s.id;if(m.og!==r){m.og=r;m.pos=0;m.merit=0}const t=W.n[s.m];if(t){const x=bond(t.id,2,'master');x.k='master';note(t.id,'入門')}Map_&&(Map_.dirty=1);CX=null}
// 出門那天可以去的三家：兩家讀同一部經、講法不同，第三家換一種勢力
function doors(){const W=S.w,m=S.me,h=place(m.loc),l=near2(W,h,26,s=>!s.d&&s.cv===m.cv&&s.p<8);l.unshift(h);const kd=s=>rootOf(W,s)?.k;let a=null,b=null;for(const s of l){const t=l.find(t=>t.id!==s.id&&t.c===s.c&&t.r!==s.r);if(t){a=s;b=t;break}}if(!a){a=l[0];b=l[1]}const ks=new Set([kd(a),kd(b)]),c=l.find(s=>s!==a&&s!==b&&s.c!==a.c&&!ks.has(kd(s)))||l.find(s=>s!==a&&s!==b);return[a,b,c].filter(Boolean)}

// ---------- 碑 ----------
function epitaph(m){const W=S.w,age=W.year-m.b,o=m.og>=0?W.o[m.og]:null,L=[],REL=Object.entries(m.rel).map(([i,x])=>[W.n[i],x]).filter(x=>x[0]);
 const first=`${realm(m.rl,m.cv)}，得年${cn(age)}。${m.cause?m.cause+'。':'壽盡。'}`;
 if(o&&m.pos>0)L.push([6+m.pos,`做過${o.n}的${rankName(o,m.pos)}。`]);if(m.sv>=400)L.push([9,`救過的人，數不清了。`]);else if(m.sv)L.push([7,`救過${m.sv===2?'兩':cn(m.sv)}個人。`]);
 const mt=REL.find(([,x])=>x.k==='mate');if(mt)L.push([9,`與${mt[0].n}成親。`]);const bf=REL.filter(([,x])=>x.v>=5&&x.k!=='mate').sort((a,b)=>b[1].v-a[1].v)[0];if(bf)L.push([7,`跟${bf[0].n}最要好。`]);const fo=REL.find(([,x])=>x.k==='foe');if(fo)L.push([5,`${fo[0].n}到現在還在生氣。`]);
 const ds=REL.filter(([,x])=>x.k==='disciple').length;if(ds)L.push([6,`有${cn(ds)}個徒弟。`]);if(m.fought)L.push([5,`上過戰場${m.wars>1?cn(m.wars)+'次':''}。`]);if(artsOf(m).length>2)L.push([5,`《${CANON[m.main].n}》學過${cn(artsOf(m).length)}派的講法。`]);if((m.cnt.lazy||0)>3)L.push([4,'很會偷懶。']);if(m.st.karma>6)L.push([4,'欠了不少債，沒有還。']);
 if(!L.length)L.push([1,Q.p(['愛吃熱的。','走路很快。','睡覺的時候會皺眉頭。'])]);return[first,...L.sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1])]}
