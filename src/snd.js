// ---------- 聲音 ----------
// 全部在瀏覽器裡當場合成，沒有音檔，不連網。
//   Snd.init()       玩家第一次點擊時呼叫。在那之前叫其他方法都沒事，mood 會先記著
//   Snd.mood(name)   配樂：e 東 w 西 war 大戰 sad 悲 tense 權謀命劫 last 末劫 title 開頭 '' 安靜。從沒指定過就放 e
//   Snd.fx(name)     音效，名字見 FX。cast:* 一律是呼叫後 0.8 秒落下，前面是吸氣
//   Snd.stop()       全部停掉；Snd.stop(1) 只停音效，配樂照放（跳過演出時用）
const Snd=(()=>{
 let a=null,on=true,cur=null,pre,fxb,mus,musW,send,revG,out,pumpT=0,slpT=0,woke=0;
 const SR=24000,TAU=Math.PI*2,D=146.83; // 緩衝都用 24k：最高到 12k 就夠，省一半記憶體；D 是 D3，所有音樂和有音高的音效都以 D 為主
 const W=()=>Math.random()*2-1,R=(p=1,q)=>q===undefined?Math.random()*p:p+Math.random()*(q-p),pk=l=>l[Math.random()*l.length|0],cl=(x,p,q)=>Math.min(q,Math.max(p,x)),N=s=>D*2**(s/12);

 // ===== 一、只算一次、之後重複用的小段聲音 =====
 const F=s=>new Float32Array(Math.ceil(s*SR));
 // 衰減的正弦。dec 是掉到 1/e 的秒數，bend 是開頭音高偏高多少（鼓皮、蹄聲用）
 const ring=(d,f,g,dec,{bend=0,bt=.03,at=0,atk=.001}={})=>{const s=at*SR|0,n=Math.min(d.length-s,dec*7*SR|0),u=1/(atk*SR);
  if(!bend){const r=Math.exp(-1/(dec*SR)),w=TAU*f/SR,c=2*r*Math.cos(w),q=r*r;let y=0,z=-Math.sin(w)/r;for(let i=0;i<n;i++){d[s+i]+=y*g*Math.min(1,i*u);const v=c*y-q*z;z=y;y=v}return}
  let p=0;for(let i=0;i<n;i++){const t=i/SR;d[s+i]+=Math.sin(p)*Math.exp(-t/dec)*g*Math.min(1,i*u);p+=TAU*f*(1+bend*Math.exp(-t/bt))/SR}};
 // 衰減的雜音，lo 以上、hi 以下濾掉
 const dust=(d,g,dec,lo,{hi=0,at=0,atk=.0008}={})=>{const s=at*SR|0,n=Math.min(d.length-s,dec*7*SR|0),k=1-Math.exp(-TAU*lo/SR),h=1-Math.exp(-TAU*hi/SR),u=1/(atk*SR),e=Math.exp(-1/(dec*SR)),m=g*Math.min(5,.6/Math.sqrt(k));let x=0,y=0,z=0,v=1;for(let i=0;i<n;i++){x+=k*(W()-x);y+=k*(x-y);z+=h*(y-z);d[s+i]+=(y-z)*v*m*Math.min(1,i*u);v*=e}};
 // 帶通雜音，從 f0 掃到 f1（箭、翻頁）
 const swish=(d,at,len,f0,f1,q,g,atk=.25)=>{const n=len*SR|0,s=at*SR|0;let l=0,b=0;for(let i=0;i<n&&s+i<d.length;i++){const u=i/n,f=2*Math.sin(Math.PI*f0*(f1/f0)**u/SR),h=W()-l-b/q;b+=f*h;l+=f*b;d[s+i]+=b*g*(u<atk?u/atk:((1-u)/(1-atk))**2)}};
 const body=(d,f,q)=>{const w=TAU*f/SR,al=Math.sin(w)/2/q,A=1+al,b=al/A,c=-2*Math.cos(w)/A,e=(1-al)/A,o=new Float32Array(d.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<d.length;i++){const y=b*(d[i]-x2)-c*y1-e*y2;x2=x1;x1=d[i];y2=y1;y1=y;o[i]=y}return o};
 const top=(l,v=.9)=>{let m=1e-9;for(const d of l)for(let i=0;i<d.length;i++){const x=Math.abs(d[i]);if(x>m)m=x}m=v/m;for(const d of l){const n=d.length,e=Math.min(n,.02*SR|0);for(let i=0;i<n;i++)d[i]*=m;for(let i=0;i<e;i++)d[n-1-i]*=i/e}return l};
 const tail=(d,s)=>{const n=s*SR|0,o=d.length-n;for(let i=0;i<n;i++)d[o+i]*=(1-i/n)**2};
 const one=(len,fn)=>{const d=F(len);fn(d);return top([d])};
 // 把很多小段撒成一整片（腳步、馬蹄、箭），之後只要放一個來源，手機才不會累
 const mix=(len,fn)=>{const l=F(len),q=F(len);fn((k,t,g,p=0,r=1)=>{if(t<0)return;const s=B(k).getChannelData(0),o=t*SR|0,n=Math.min(l.length-o,s.length/r-1|0),x=g*Math.cos((p+1)*.785),y=g*Math.sin((p+1)*.785);for(let i=0;i<n;i++){const j=i*r,c=j|0,v=s[c]+(s[c+1]-s[c])*(j-c);l[o+i]+=v*x;q[o+i]+=v*y}});return top([l,q])};
 // 撥弦（Karplus–Strong），每個音兩條略微不準的弦
 const STR={qin:{len:4.6,t60:6.5,k:.4,ex:.3,p:.13,s:[[0,1,1],[1.4,.6,.5]],b:[[118,1.4,2],[320,.7,2]]},lute:{len:2.7,t60:3,k:.6,ex:.55,p:.17,s:[[-2.6,1,1],[3,.85,.85]],b:[[185,1.1,2],[430,.8,2]]},mute:{len:.7,t60:.45,k:.34,ex:.35,p:.2,s:[[0,1,1]],b:[[150,1.3,2]]}};
 const string=(kd,s0)=>{const o=STR[kd],f=N(s0),d=F(o.len);
  for(const[det,g,tm]of o.s){const T=SR/f/2**(det/1200),dl=(1-o.k)/o.k,n=Math.floor(T-dl-.15),fr=T-dl-n,c=(1-fr)/(1+fr),g0=10**(-3/(f*o.t60*tm*(110/f)**.4)),e=new Float32Array(n),q=new Float32Array(n),pp=Math.max(1,Math.round(n*o.p));let y=0,m=0;
   for(let i=0;i<n*2;i++){y+=o.ex*(W()-y);e[i%n]=y}for(let i=0;i<n;i++)q[i]=e[i]-e[(i-pp+n)%n];
   let lp=0,x1=0,y1=0,j=0;for(let i=0;i<d.length;i++){const v=q[j];d[i]+=v*g;lp+=o.k*(v-lp);const z=c*(lp-y1)+x1;x1=lp;y1=z;q[j]=g0*z;if(++j===n)j=0}}
  for(const[c,g,q]of o.b){const r=body(d,c,q);for(let i=0;i<d.length;i++)d[i]+=r[i]*g}
  tail(d,o.len*.4);return top([d])};
 // 人聲：聲帶的鋸齒波過三個共振峰。wail 是哀號，否則是吶喊
 const voices=(n,len,wail)=>one(len,d=>{const k=1-Math.exp(-TAU*1100/SR),P=wail?[[610,90,1],[1010,120,.6],[2450,220,.18]]:[[780,100,1],[1250,130,.65],[2500,240,.24]];
  for(let v=0;v<n;v++){const man=R()<.78,f=(man?R(125,215):R(230,320))/SR,vt=man?R(.94,1.06):R(1.1,1.2),s=R(.32*len)*SR|0,m=Math.min(d.length-s,R(.45,.68)*len*SR|0),am=R(.5,1),
   [[a0,b0,g0],[a1,b1,g1],[a2,b2,g2]]=P.map(([c,b,g])=>{const r=Math.exp(-Math.PI*b/SR),w=TAU*c*vt/SR;return[2*r*Math.cos(w),-r*r,g*(1-r)*Math.sqrt(1-2*r*Math.cos(2*w)+r*r)]});
   // 音高和大小每 64 格算一次就夠
   const vr=TAU*R(4.5,6.5)/SR;let ph=R(),jt=0,lp=0,y0=0,z0=0,y1=0,z1=0,y2=0,z2=0,inc=f,e=0,de=0;
   for(let i=0;i<m;i++){if(!(i&63)){const u=i/m,q=wail?Math.sin(Math.PI*u):Math.min(1,u*9)*Math.min(1,(1-u)*2.6);jt+=.12*(W()*.06-jt);inc=f*(wail?(u<.2?1+u:1.2-.55*(u-.2))+.02*Math.sin(vr*i):u<.25?.8+1.6*u:1.2-.3*(u-.25))*(1+jt);de=(q-e)/64}
    e+=de;ph+=inc;if(ph>1)ph--;lp+=k*(1-2*ph+W()*.3-lp);const h=g0*lp+a0*y0+b0*z0,o=g1*lp+a1*y1+b1*z1,q=g2*lp+a2*y2+b2*z2;z0=y0;y0=h;z1=y1;y1=o;z2=y2;y2=q;d[s+i]+=(h+o+q)*e*am}}});
 const bufs={},gauss=s=>(R()+R()+R()+R()-2)*s;
 const MAKE={
  white:()=>{const d=F(2.7);for(let i=0;i<d.length;i++)d[i]=W()*.6;return[d]},
  brown:()=>{const n=4*SR,m=SR>>2,s=F(4.25),d=F(4);let y=0,e=0;for(let i=0;i<s.length;i++)s[i]=y=(y+W()*.06)*.988;for(let i=0;i<n;i++){d[i]=i<m?s[i]*Math.sqrt(i/m)+s[n+i]*Math.sqrt(1-i/m):s[i];e+=d[i]*d[i]}e=.3/Math.sqrt(e/n);for(let i=0;i<n;i++)d[i]*=e;return[d]},
  foot:i=>one(.16,d=>{ring(d,76+i*9,.6,.035,{bend:.6});dust(d,.8,.028,620,{hi:90});dust(d,.45,.022,1900,{hi:500})}),
  hoof:i=>one(.16,d=>{ring(d,128+i*22,1,.032,{bend:.5});ring(d,390+i*40,.2,.012);dust(d,.7,.022,850)}),
  thunk:i=>one(.2,d=>{ring(d,190+i*45,.8,.035,{bend:.3});ring(d,470+i*60,.3,.02);dust(d,.6,.014,1700)}),
  clang:i=>one(.6,d=>{const f=[415,520,655,790][i];[[1,.45,.16],[1.51,.8,.15],[2.33,.7,.12],[3.1,.42,.09],[4.4,.2,.06],[5.3,.1,.04]].forEach(([r,g,t])=>{ring(d,f*r,g,t);ring(d,f*r*1.006,g*.6,t)});dust(d,.7,.007,4200)}),
  rock:i=>one(.4,d=>{ring(d,95+i*62,.9,.05,{bend:.25});ring(d,310+i*85,.35,.028);dust(d,.9,.045,560+i*160)}),
  snap:()=>one(1.1,d=>{dust(d,.9,.01,4600);dust(d,1,.05,1500);dust(d,.8,.17,420)}),
  pop:i=>one(.06,d=>{dust(d,1,.004,3000,{hi:300});ring(d,520+i*330,.5,.006)}),
  glass:i=>one(1.6,d=>{const f=[587,784,988][i];[[1,1,.4],[2.01,.25,.3],[2.76,.4,.2],[5.4,.06,.06]].forEach(([r,g,t])=>{ring(d,f*r,g,t,{atk:.004});ring(d,f*r*1.003,g*.5,t,{atk:.004})})}),
  scale:i=>one(.16,d=>{const f=[640,810,1020][i];ring(d,f,.8,.022);ring(d,f*2.4,.35,.012);ring(d,f*.37,.5,.03);dust(d,.5,.005,3400)}),
  drum:()=>one(1.7,d=>{ring(d,54,1,.34,{bend:.85,bt:.035});ring(d,86,.5,.2,{bend:.5});ring(d,117,.4,.13);ring(d,150,.25,.09);dust(d,.5,.018,900);dust(d,.35,.08,260)}),
  tom:()=>one(.9,d=>{ring(d,94,1,.17,{bend:.6});ring(d,150,.5,.11,{bend:.3});ring(d,214,.3,.07);dust(d,.5,.012,1300);dust(d,.25,.04,420)}),
  tick:()=>one(.12,d=>{ring(d,610,1,.016);ring(d,1240,.35,.008);dust(d,.3,.004,2600)}),
  bell:()=>one(6.5,d=>{[[.5,.55,3],[1,1,2.2],[1.19,.5,1.5],[1.5,.35,1.2],[2,.75,1.4],[2.52,.26,.8],[3.01,.32,.7],[4.1,.16,.4],[5.3,.07,.25]].forEach(([r,g,t])=>{ring(d,D*r,g,t);ring(d,D*r+.7+r*.35,g*.7,t*.9)});dust(d,.5,.02,1300);ring(d,92,.5,.06,{bend:.4});tail(d,3.5)}),
  gong:()=>one(5.5,d=>{[[1,1,2,.004],[1.48,.7,1.7,.01],[2.03,.75,1.5,.02],[2.51,.5,1.2,.05],[2.93,.5,1.1,.08],[3.4,.4,1,.12],[4.1,.34,.8,.16],[4.9,.26,.7,.2],[5.6,.2,.6,.22],[6.7,.13,.5,.25],[7.9,.08,.4,.25]].forEach(([r,g,t,k])=>{ring(d,73.4*r,g,t,{atk:k});ring(d,73.4*r*1.004+.4,g*.7,t,{atk:k})});dust(d,.3,.03,500);tail(d,3)}),
  harm:i=>one(3,d=>{const f=N(i);ring(d,f,1,.75,{atk:.003});ring(d,f*1.0012,.5,.5,{atk:.003});ring(d,f*2,.22,.4);ring(d,f*3,.1,.22);dust(d,.12,.006,1600)}),
  crow:i=>one(.42,d=>{const f0=i?395:440;let p=0,l=0,b=0,l2=0,b2=0,k=0;for(let j=0,n=(i?.4:.31)*SR|0;j<n;j++){const u=j/n;p+=f0*(1.06-.24*u+.03*W())/SR;if(p>1)p--;const s=((1-2*p)*.7+W()*.5)*(1+.75*Math.sin(TAU*74*j/SR)),f=2*Math.sin(Math.PI*1150/SR),g=2*Math.sin(Math.PI*1750/SR);b+=f*(s-l-b*.45);l+=f*b;b2+=g*(s-l2-b2*.35);l2+=g*b2;k+=.45*((b+b2*.6)-k);d[j]=k*Math.min(1,u*14)*Math.min(1,(1-u)*3.2)}}),
  page:i=>one(.34,d=>{swish(d,0,.17,1000+i*150,2300,1.1,.8,.6);swish(d,.12+i*.015,.14,1900,1000,1.2,1,.12);dust(d,.12,.008,1500,{at:.2+i*.02,hi:300})}),
  yell:()=>voices(4,2.2,0),wail:()=>voices(4,3.1,1),
  step:()=>mix(.8,put=>{for(let i=0;i<230;i++)put('foot:'+(i%3),Math.max(0,.13+gauss(.09)),R(.3,1),W()*.9,R(.75,1.3));for(let i=0;i<26;i++)put('scale:'+(i%3),Math.max(0,.17+gauss(.1)),R(.03,.1),W(),R(.7,1.1))}),
  gallop:()=>mix(3.8,put=>{for(let t=.05;t<3.6;t+=.44)for(let h=0;h<3;h++)for(const[o,v]of[[0,.7],[.11,.8],[.22,1.25]])put('hoof:'+h,t+o+R(.014),2.1*v*Math.min(1,.45+t*.35),(h-1)*.35,R(.95,1.05));for(let h=0;h<22;h++){const T=R(.43,.52),p=W()*.95,s=R(T)+Math.max(0,h-8)*.06,g=R(.2,.5);for(let t=s;t<3.5;t+=T)for(const[o,v]of[[0,.6],[.12,.7],[.24,1]])put('hoof:'+(h%3),t+o+R(.012),g*v*Math.min(1,.35+t*.4),p,R(.85,1.15))}}),
  volley:()=>mix(2.9,put=>{for(let i=0;i<46;i++)put('thunk:'+(i%3),R(.13),R(.1,.28),W(),R(1.2,1.7));for(let i=0;i<64;i++)put('dart:'+(i%4),.12+R()*R()*1.5,R(.25,.8),W(),R(.75,1.25));for(let i=0;i<58;i++)put('thunk:'+(i%3),1.05+R()*R()*1.4+R(.2),R(.15,.75),W(),R(.7,1.2))}),
  dart:i=>one(.6,d=>swish(d,0,.42+i*.05,1750-i*130,620,3.2,1,.42)),
  melee:()=>mix(3.3,put=>{for(let i=0;i<30;i++){const t=.02+i*.098+R(.07),p=W()*.95,g=i%5?R(.15,.5):R(.85,1.2);put('clang:'+(i%4),t,g,p,R(.85,1.4));if(i%5===0)put('clang:'+((i+1)%4),t+.012,g*.7,p,R(1.1,1.5));put('thunk:'+(i%3),t,g*.45,p,R(.6,1))}for(let i=0;i<20;i++)put('foot:'+(i%3),R(3),R(.1,.35),W(),R(.8,1.3))}),
  run:()=>mix(3.8,put=>{for(let i=0;i<330;i++){const t=R()**1.35*3.6;put('foot:'+(i%3),t,R(.25,.9)*(1-t/4.6),W(),R(1.05,1.6))}for(let i=0;i<9;i++)put('clang:'+(i%4),R(2.2),R(.06,.2),W(),R(.6,.9))}),
  flap:()=>one(2.7,d=>{let t=.05,g=1;while(t<2.5){dust(d,g*R(.5,1),.028,R(420,820),{at:t,atk:.012});dust(d,g*R(.1,.25),.01,2000,{at:t+.016,hi:500});t+=R(.085,.16)+(1-g)*.09;g=1-t/2.9}})
 };
 for(const k in STR)MAKE[k]=s=>string(k,s);
 const B=k=>bufs[k]||(bufs[k]=(()=>{const[n,v]=k.split(':'),l=MAKE[n](+(v||0)),b=a.createBuffer(l.length,l[0].length,SR);l.forEach((d,i)=>b.getChannelData(i).set(d));return b})());
 // 開場以後趁空檔先把常用的算好，一次一個，不卡畫面
 const warm=l=>{const k=l.shift();if(!k||!a)return;try{k==='ir'?revG.ir():B(k)}catch(e){}setTimeout(()=>warm(l),45)};
 const WARM='ir white brown page:0 page:1 page:2 qin:-12 qin:0 qin:6 qin:9 qin:3 drum tom foot:0 foot:1 foot:2 step:0 step:1 hoof:0 hoof:1 hoof:2 gallop thunk:0 thunk:1 thunk:2 dart:0 dart:1 dart:2 dart:3 volley clang:0 clang:1 clang:2 clang:3 melee run yell:0 yell:1 yell:2 yell:3 wail:0 wail:1 wail:2 snap rock:0 rock:1 rock:2 bell gong flap'.split(' ');

 // ===== 二、接線 =====
 const gain=(v,to)=>{const n=a.createGain();n.gain.value=v;if(to)n.connect(to);return n};
 const filt=(ty,f,q=.7,to)=>{const n=a.createBiquadFilter();n.type=ty;n.frequency.value=f;n.Q.value=q;if(to)n.connect(to);return n};
 // 折線包絡 [[秒,值],…]：兩端都大於零走指數，不然走直線
 const env=(p,t,l)=>{let u=l[0][1];p.setValueAtTime(u,t+l[0][0]);for(let i=1;i<l.length;i++){const[s,v]=l[i];if(u>0&&v>0)p.exponentialRampToValueAtTime(v,t+s);else p.linearRampToValueAtTime(v,t+s);u=v}};
 const hold=p=>{const n=a.currentTime,v=p.value;p.cancelScheduledValues(n);p.setValueAtTime(v,n);return v},ramp=(p,v,d)=>{hold(p);p.linearRampToValueAtTime(v,a.currentTime+d)};
 // 一組聲音：i 近的入口、f 遠的入口（幾乎只有回音）、m 乾聲、s 送去回音。要收就收 m 和 s
 const grp=(lv,wet,dry,snd)=>{const x={m:gain(lv,dry),s:gain(lv,snd),lv};x.i=gain(1,x.m);x.i.connect(gain(wet,x.s));x.f=gain(1,x.s);x.f.connect(gain(.22,x.m));return x};
 const cut=(x,d)=>{ramp(x.m.gain,0,d);ramp(x.s.gain,0,d);clearTimeout(x.tm);live.delete(x);setTimeout(()=>{try{x.m.disconnect();x.s.disconnect()}catch(e){}},d*1e3+80)};
 const to=(n,x,p,far)=>{const d=x.i?(far?x.f:x.i):x;if(p&&a.createStereoPanner){const q=a.createStereoPanner();q.pan.value=cl(p,-1,1);n.connect(q);q.connect(d)}else n.connect(d)};
 const play=(x,k,t,g,{r=1,p=0,far=0,lp=0,hp=0,len=0,fade=.08,env:e}={})=>{const s=a.createBufferSource(),v=gain(e?0:g);s.buffer=B(k);s.playbackRate.value=r;let n=s;if(lp){const f=filt('lowpass',lp.length?lp[0][1]:lp);if(lp.length)env(f.frequency,t,lp);n.connect(f);n=f}if(hp){const f=filt('highpass',hp);n.connect(f);n=f}n.connect(v);to(v,x,p,far);
  if(e)env(v.gain,t,e.map(([t,u])=>[t,u*g]));s.start(t);if(len){if(!e){v.gain.setValueAtTime(g,t+len);v.gain.linearRampToValueAtTime(0,t+len+fade)}s.stop(t+len+fade+.02)}return s};
 // 雜音：g、f 都是包絡（f 也可以是一個數）。am 是抖動 [快慢, 深淺]
 const nz=(x,t,g,f,{ty='bandpass',q=1,b='white',p=0,far=0,am=0}={})=>{const s=a.createBufferSource(),k=filt(ty,400,q),v=gain(0),n=g[g.length-1][0],u=B(b);s.buffer=u;s.loop=true;env(k.frequency,t,f.length?f:[[0,f]]);env(v.gain,t,g);s.connect(k);k.connect(v);let o=v;if(am){o=gain(1-am[1]);v.connect(o);lfo(am[0],am[1],t,n,o.gain,am[2])}to(o,x,p,far);s.start(t,R(u.duration*.9));s.stop(t+n+.03)};
 const lfo=(f,dep,t,n,prm,ty='sine')=>{const o=a.createOscillator(),g=gain(dep);o.type=ty;o.frequency.value=f;o.connect(g);g.connect(prm);o.start(t);o.stop(t+n+.05);return g.gain};
 const tn=(x,t,g,f,{w='sine',p=0,far=0,det=0,vib=0,vr=5,lp=0}={})=>{const o=a.createOscillator(),v=gain(0),n=g[g.length-1][0];if(typeof w==='string')o.type=w;else o.setPeriodicWave(w);env(o.frequency,t,f.length?f:[[0,f]]);o.detune.value=det;env(v.gain,t,g);if(vib)lfo(vr,vib,t,n,o.detune);if(lp){const k=filt('lowpass',lp);o.connect(k);k.connect(v)}else o.connect(v);to(v,x,p,far);o.start(t);o.stop(t+n+.03)};
 const waves={},wave=(k,fn,n=28)=>waves[k]||(waves[k]=(()=>{const im=new Float32Array(n+1);for(let h=1;h<=n;h++)im[h]=fn(h);return a.createPeriodicWave(new Float32Array(n+1),im)})());
 const forms=(l,f)=>l.reduce((s,[c,b,g])=>s+g/Math.sqrt(1+((f-c)/b)**2),.015);
 let bend=null;const curve=fn=>{const c=new Float32Array(2049);for(let i=0;i<2049;i++)c[i]=fn(i/1024-1);return c};
 // 重低音：往下掉的正弦推進飽和，多出來的泛音讓手機小喇叭也聽得到「重」
 const boom=(x,t,f0,f1,len,g,{atk=.005,fall=.16,dr=1,mid=.8,far=0}={})=>{const o=a.createOscillator(),e=gain(0),s=a.createWaveShaper(),k=filt('lowpass',520,.6),v=gain(0);env(v.gain,t,[[0,g*.8],[len*.14,g*.62],[len*.45,g*.2],[len,.0008]]);s.curve=bend||(bend=curve(x=>Math.tanh(3.2*x)));env(o.frequency,t,[[0,f0],[fall,f0*.35+f1*.65],[len,f1]]);env(e.gain,t,[[0,0],[atk,dr],[len*.3,dr*.42],[len,.002]]);o.connect(e);e.connect(s);s.connect(k);k.connect(v);to(v,x,0,far);o.start(t);o.stop(t+len+.03);if(mid)nz(x,t,[[0,.001],[atk+.004,g*mid*3.2],[len*.12+.05,g*mid*1.7],[len*.3+.1,g*mid*.6],[len*.75,.001]],[[0,1050],[len*.12,620],[len*.75,330]],{q:.5,far})};
 const rumble=(x,t,len,g,f,n=5)=>{const e=[[0,.001],[.06,g]];for(let i=1;i<n;i++)e.push([.06+(len-.3)*i/n,g*R(.35,1)*(1-i/n*.75)]);e.push([len,.0008]);nz(x,t,e,[[0,f*2.4],[len*.3,f*1.5],[len,f*.8]],{ty:'lowpass',b:'brown'})};
 // 吸氣：越來越近，然後一下子沒有了
 const breath=(x,t,f0,f1,g,q=1.2,am)=>nz(x,t,[[0,.001],[.4,g*.22],[.7,g],[.725,0]],[[0,f0],[.72,f1]],{q,am});

 // ===== 三、樂器 =====
 // 撥弦：只存每三個半音一條，中間的改播放速度。from 從旁邊滑進來，vib 吟，go=[半音,秒] 按著滑到別的音
 const pl=(kd,x,t,s,v,{from=0,vib=0,go=0,p=0,len=0}={})=>{const g=cl(Math.round(s/3)*3,-24,30),r=2**((s-g)/12),q=play(x,kd+':'+g,t,v,{r,p,len}).playbackRate;if(from){q.setValueAtTime(r*2**(from/12),t);q.exponentialRampToValueAtTime(r,t+.12)}if(go){q.setValueAtTime(r,t+go[1]);q.exponentialRampToValueAtTime(r*2**((go[0]-s)/12),t+go[1]+.17)}if(vib){const d=lfo(R(4.2,5.4),0,t,2.4,q);env(d,t,[[0,0],[.3,0],[.6,r*.011],[2.2,0]])}};
 // 一條連著的旋律（簫、胡琴）：一個振盪器滑著走。ns=[[半音,秒],…]
 const line=(x,t,ns,v,{w,glide=.03,att=.12,vib=14,vr=5,air=0,lp=2400,dip=.5,p=0}={})=>{const T=ns.reduce((s,n)=>s+n[1],0),o=a.createOscillator(),g=gain(0),k=filt('lowpass',lp,.5);o.setPeriodicWave(w);const dep=lfo(vr*R(.93,1.07),0,t,T+1,o.detune);o.frequency.setValueAtTime(N(ns[0][0])*.97,t);dep.setValueAtTime(0,t);g.gain.setValueAtTime(0,t);
  let f=0;if(air){const s=a.createBufferSource(),b=gain(air);f=filt('bandpass',N(ns[0][0]),2.2);s.buffer=B('white');s.loop=true;s.connect(f);f.connect(b);b.connect(g);s.start(t,R(2));s.stop(t+T+1)}
  let u=t;for(const[s,d]of ns){const q=v*R(.85,1.05);o.frequency.setTargetAtTime(N(s),u,glide);f&&f.frequency.setTargetAtTime(N(s)*1.5,u,glide);g.gain.setTargetAtTime(q,u,att/2);if(d>.9)g.gain.setTargetAtTime(q*.68,u+d*.55,d*.3);g.gain.setTargetAtTime(q*dip,u+d-.07,.03);dep.setTargetAtTime(0,u,.03);if(d>.55)dep.setTargetAtTime(vib*R(.7,1.2),u+Math.min(.5,d*.4),.22);u+=d}
  g.gain.setTargetAtTime(0,u-.04,.2);o.connect(k);k.connect(g);to(g,x,p);o.start(t);o.stop(u+1.2);return T};
 const xiao=(x,t,ns,v,o)=>line(x,t,ns,v,{w:wave('xiao',h=>[0,1,.26,.17,.05,.03,.015][h]||0,6),air:.5,...o});
 const erhu=(x,t,ns,v,o)=>line(x,t,ns,v,{w:wave('erhu',h=>forms([[480,220,1],[1050,300,.55],[2100,500,.16]],h*330)/h**.55,22),glide:.05,att:.2,vib:24,vr:5.6,air:.05,lp:2100,dip:.62,...o});
 const VOW={a:[[660,120,1],[1080,150,.5],[2600,260,.1]],o:[[420,100,1],[780,130,.35],[2500,260,.04]],u:[[310,90,1],[690,140,.14]]};
 // 人聲和聲：共振峰直接做進波形，一個人一個振盪器，不必再濾
 const choir=(x,t,ss,len,v,{vo='o',at=1.6,re=1.8,far=0,n=3}={})=>{const g=gain(0),l=[4.7,5.3,5.9].map(f=>{const o=a.createOscillator(),d=gain(R(9,14));o.frequency.value=f;o.connect(d);o.start(t);o.stop(t+len+.05);return d});env(g.gain,t,[[0,0],[at,v],[Math.max(at+.05,len-re),v*.85],[len,0]]);to(g,x,0,far);ss.forEach((s,j)=>{const w=wave('v'+vo+s,h=>forms(VOW[vo],h*N(s))/h**.7);for(let i=0;i<n;i++){const o=a.createOscillator();o.setPeriodicWave(w);o.frequency.value=N(s);o.detune.value=(i-(n-1)/2)*9+R(-4,4);l[(i+j)%3].connect(o.detune);o.connect(g);o.start(t);o.stop(t+len+.05)}})};
 const organ=(x,t,ss,len,v)=>ss.forEach(s=>tn(x,t+R(.03),[[0,0],[.32,v],[len-.1,v*.9],[len+.5,0]],N(s),{w:wave('organ',h=>[0,1,.5,.12,.26,.02,.07,0,.08][h]||0,8),det:R(-3,3),lp:1700}));
 const strs=(x,t,ss,len,v,{lp=700,trem=0,at=1.2,re=1}={})=>{const k=filt('lowpass',lp,.6),g=gain(0);let o=g;env(g.gain,t,[[0,0],[at,v],[Math.max(at+.05,len-re),v],[len,0]]);k.connect(g);if(trem){o=gain(1-.4*trem);g.connect(o);lfo(R(6.5,7.5),.4*trem,t,len,o.gain)}to(o,x);ss.forEach(s=>[-6,6].forEach(d=>{const q=a.createOscillator();q.type='sawtooth';q.frequency.value=N(s);q.detune.value=d+R(-2,2);q.connect(k);q.start(t);q.stop(t+len+.05)}))};
 const brass=(x,t,s,len,v,{br=1,far=0,at=.1}={})=>{const f=N(s),k=filt('lowpass',f,1.2),g=gain(0);env(k.frequency,t,[[0,f*1.4],[at*1.6,f*(2.2+3*br)],[len*.75,f*(2.6+4.4*br)],[len,f*1.3]]);env(g.gain,t,[[0,0],[at,v*.7],[len*.66,v],[len*.85,v*.4],[len,.001]]);k.connect(g);to(g,x,0,far);[-7,5].forEach(d=>{const o=a.createOscillator();o.type='sawtooth';env(o.frequency,t,[[0,f*.93],[at*1.2,f],[len*.8,f],[len,f*.975]]);o.detune.value=d;o.connect(k);o.start(t);o.stop(t+len+.03)});nz(x,t,[[0,0],[at,v*.12],[len*.5,v*.05],[len,0]],f*4,{q:.8})};
 const hit=(x,t,v,k='drum')=>play(x,k,t,v,{r:R(.97,1.03),lp:500+1900*v,p:k==='tom'?R(-.35,.35):0});

 // ===== 四、音效 ===== 名字:[長度,音量,回音,做法]
 const T0=.8; // 大能出手：吸氣 .72 秒，空一下，這時候落下
 const crowd=(x,t,k,n,g,lo,hi,o={})=>{for(let i=0;i<n;i++)play(x,k+':'+(i%(k==='yell'?4:3)),t+R(.3)+i*(o.gap||.1),g*R(.7,1),{r:R(lo,hi),p:W()*.8,lp:o.lp||2600,far:o.far,hp:180})};
 const FX={
  march:[4.8,0.308,.16,(x,t)=>{for(let i=0;i<8;i++)play(x,'step:'+(i%2),t+i*.54+R(.012),[.5,.75,1,1,1,1,.8,.5][i],{r:R(.96,1.03)});nz(x,t,[[0,0],[1,.22],[3.6,.22],[4.7,0]],200,{ty:'lowpass',b:'brown'});for(let i=0;i<8;i++)nz(x,t+.1+i*.54,[[0,.001],[.05,.16],[.2,.001]],[[0,1500],[.2,2300]],{q:1.2,p:i%2?.4:-.4})}],
  horn:[4,0.128,.45,(x,t)=>{for(const[s,g]of[[-12,.55],[0,.4]]){brass(x,t,s,.95,g);brass(x,t+.98,s+7,2.5,g*1.1,{br:1.15,at:.14})}}],
  charge:[4.2,0.391,0.16,(x,t)=>{play(x,'gallop',t,1,{r:R(.97,1.05),env:[[0,.3],[.9,.8],[2,1],[3,.9],[3.75,.01]]});crowd(x,t+.25,'yell',7,.4,.85,1.18,{gap:.22});rumble(x,t,3.9,.25,110,4)}],
  arrows:[3.1,0.267,.2,(x,t)=>play(x,'volley',t,1,{r:R(.94,1.06),lp:4200})],
  clash:[3.5,0.555,.18,(x,t)=>{play(x,'melee',t,1,{r:R(.95,1.05),lp:4600});crowd(x,t,'yell',5,.26,.85,1.12,{gap:.3,lp:2200})}],
  hush:[.6,1.3,.1,(x,t)=>{nz(x,t,[[0,.001],[.24,.4],[.27,0]],[[0,1500],[.26,140]],{q:.8})}],
  'cast:劍':[4.8,0.484,0.42,(x,t)=>{const T=t+T0;breath(x,t,700,2300,.5,3);[[659,.05],[880,.055],[1318,.025]].forEach(([f,g])=>tn(x,t,[[0,0],[.7,g],[.73,0]],f,{vib:12,vr:7}));
   // 先是一條細線，聲音才追上來；鐵還在響
   nz(x,T,[[0,.001],[.008,1.5],[.2,.001]],[[0,3400],[.19,520]],{q:1.8});[[294,.5],[441,.46],[676,.36],[985,.2],[1410,.07]].forEach(([f,g],i)=>[-4,5].forEach(d=>tn(x,T,[[0,0],[.006,g*.4],[.2,g],[3.7-i*.5,.001]],f,{det:d,p:i%2?.4:-.4})));
   boom(x,T+.2,112,37,2.4,1,{mid:.4});play(x,'snap',T+.2,.9,{r:.7,lp:1500});nz(x,T+.22,[[0,.001],[.05,.8],[1.5,.001]],[[0,1500],[1.4,420]],{q:1});rumble(x,T+.3,2.6,.6,130)}],
  'cast:火':[4.8,0.677,0.26,(x,t)=>{const T=t+T0;breath(x,t,160,620,1.6,.8,[13,.35]);nz(x,T,[[0,.001],[.07,3],[.5,2.1],[2.1,1.2],[3.6,.001]],[[0,170],[.13,1400],[.8,560],[2,700],[3.6,190]],{ty:'lowpass',am:[8.5,.42,'triangle']});nz(x,T+.05,[[0,.001],[.2,1.2],[3.4,.001]],[[0,300],[3.2,520]],{q:.9,am:[13.7,.45,'triangle']});boom(x,T,84,38,1.5,.8,{atk:.03,mid:.12});for(let i=0;i<46;i++)play(x,'pop:'+(i%3),T+.2+R()**1.4*3.2,R(.25,1),{r:R(.6,1.3),p:W()})}],
  'cast:雷':[5,0.594,0.3,(x,t)=>{const T=t+T0;[0,.22,.38,.5,.59,.65].forEach((d,i)=>play(x,'snap',t+d,.1+i*.07,{r:1.5,p:W(),hp:300,len:.09}));tn(x,t,[[0,.001],[.7,.16],[.725,0]],98,{w:'sawtooth',lp:700});[[0,1.7],[.1,1],[.21,1.5],[.4,.9],[.68,.6]].forEach(([d,g])=>play(x,'snap',T+d,g,{r:R(.85,1.1),p:W()*.6,lp:4200}));boom(x,T,125,38,1.6,.9,{mid:.1});boom(x,T+.21,100,38,1.4,.6,{mid:.1});rumble(x,T+.4,3.7,1.7,170,9);play(x,'snap',T+1.7,.7,{r:.45,lp:700,far:1})}],
  'cast:水':[5.3,0.578,0.36,(x,t)=>{const T=t+T0;nz(x,t,[[0,.001],[.45,.5],[.7,1],[.73,0]],[[0,900],[.72,210]],{q:.9});nz(x,T,[[0,.001],[.3,2.8],[.95,1.2],[1.35,.7],[1.9,1.5],[4.3,.001]],[[0,220],[.32,1500],[1,480],[1.35,420],[1.9,980],[4.3,200]],{ty:'lowpass'});nz(x,T+.1,[[0,.001],[.3,.6],[1,.1],[1.8,.4],[3.6,.001]],[[0,900],[.3,2100],[1,1100],[1.8,1700],[3.6,700]],{q:.8,p:.4});boom(x,T+.05,66,40,2,.8,{atk:.16,mid:.06});boom(x,T+1.6,58,40,1.5,.45,{atk:.2,mid:.05});for(let i=0;i<30;i++){const f=R(230,640);tn(x,T+.6+R(3),[[0,0],[.012,R(.1,.3)],[.13,.001]],[[0,f],[.12,f*1.8]],{p:W()})}}],
  'cast:山':[5.2,0.639,0.26,(x,t)=>{const T=t+T0;nz(x,t,[[0,.001],[.7,1.6],[.73,0]],[[0,90],[.72,200]],{ty:'lowpass',b:'brown'});for(let i=0;i<6;i++)play(x,'rock:0',t+.1+i*.1,.1+i*.06,{r:.7,p:W()});boom(x,T,74,30,3,1.15,{fall:.3,mid:.22});play(x,'snap',T,1.3,{r:.42,lp:620});boom(x,T+.42,60,32,1.8,.8,{mid:.15});play(x,'rock:0',T+.42,1.6,{r:.5});rumble(x,T+.05,3.6,.8,95,7);for(let i=0;i<34;i++){const d=R()**1.6*3+.25;play(x,'rock:'+(i%3),T+d,R(.5,1.5)*(1-d/4),{r:R(.45,.95),p:W()})}}],
  'cast:音':[5,1.04,.45,(x,t)=>{const T=t+T0;[-12,-5,0].forEach((s,i)=>tn(x,t,[[0,.001],[.7,.16],[.73,0]],[[0,N(s)*.92],[.72,N(s)]],{w:'triangle',det:i*4}));play(x,'gong',T,1.1);play(x,'gong',T,.5,{r:2,p:-.3});boom(x,T,98,42,1.4,.5,{mid:.5});
   // 一圈一圈推過去
   [0,.46,.92,1.38].forEach((d,i)=>{const g=.55*.74**i;[-12,-5,0,7,12,19].forEach((s,j)=>tn(x,T+d,[[0,0],[.05,g/(1+j*.14)],[.95,.001]],[[0,N(s)*1.04],[.3,N(s)]],{w:'triangle',p:(j%2?1:-1)*i*.22}));if(i)boom(x,T+d,74,44,.8,g*.9,{mid:.6})})}],
  'cast:影':[4.9,0.644,.42,(x,t)=>{const T=t+T0;breath(x,t,1300,380,.7,2.4,[14,.45]);boom(x,T,78,35,3,.75,{atk:.07,fall:.6,mid:.45});[0,1,6].forEach((s,i)=>tn(x,T,[[0,0],[.08,.5],[1.6,.3],[3.1,.001]],[[0,N(s+12)],[1.9,N(s-17)]],{w:'sawtooth',lp:820,p:(i-1)*.5}));nz(x,T+.1,[[0,.001],[.5,1.7],[3.4,.001]],[[0,620],[1.4,330],[3.4,500]],{q:5,am:[9,.4]});nz(x,T+.4,[[0,.001],[.7,.9],[2.8,.001]],[[0,1100],[2.8,760]],{q:7,am:[13,.45],p:-.5})}],
  'cast:光':[5.2,0.368,.5,(x,t)=>{const T=t+T0;choir(x,t,[0,7],.74,.3,{vo:'u',at:.7,re:.02,n:2});breath(x,t,500,1500,.12);choir(x,T,[-12,0,4,7,12],3.9,.62,{vo:'a',at:.035,re:3.2});boom(x,T,110,49,2,.95);organ(x,T,[-12,-5,0],2.4,.16);nz(x,T,[[0,.001],[.03,.4],[2.6,.001]],[[0,1500],[2.6,620]],{q:.6});play(x,'bell',T,.35,{r:2})}],
  'guard:鐘':[6.2,0.453,.3,(x,t)=>{play(x,'bell',t,1);boom(x,t,96,60,.6,.35)}],
  'guard:城':[2.6,0.42,.22,(x,t)=>{nz(x,t,[[0,.001],[.12,.5],[.85,1.1],[.92,0]],[[0,230],[.9,420]],{ty:'lowpass',b:'brown',am:[23,.45,'sawtooth']});nz(x,t,[[0,.001],[.8,.22],[.9,0]],540,{q:1.4,am:[31,.45,'square']});for(let i=0;i<9;i++)play(x,'rock:'+(i%3),t+i*.095+R(.03),.16+i*.02,{r:R(.7,1),p:W()*.7});boom(x,t+.95,92,44,.9,.9);play(x,'rock:0',t+.95,.9,{r:.6});play(x,'rock:1',t+.97,.6,{r:.7});rumble(x,t+.97,1.4,.5,130,3)}],
  'guard:鏡':[3,0.444,.5,(x,t)=>{nz(x,t,[[0,.001],[.28,.3],[.5,.001]],[[0,420],[.3,1500],[.5,900]],{q:2.2,p:-.5});[0,1,2,1,2].forEach((g,i)=>play(x,'glass:'+g,t+.1+i*.055,.42,{r:[1,1,1,1.335,1.19][i],p:-.7+i*.3}));[2,1,0].forEach((g,i)=>play(x,'glass:'+g,t+.72+i*.09,.26-.05*i,{r:.75,p:.8-i*.5,far:1}));tn(x,t+.1,[[0,0],[.02,.24],[1.6,.001]],N(0),{w:'triangle'})}],
  'guard:空':[2.4,0.268,.12,(x,t)=>{nz(x,t,[[0,.001],[.05,.8],[.5,.35],[.62,0]],[[0,1700],[.6,70]],{ty:'lowpass'});tn(x,t,[[0,0],[.04,.5],[.5,.3],[.62,0]],[[0,360],[.6,48]]);boom(x,t+1.15,58,46,.5,.3,{atk:.02});duck(.05,.3,1.2,1.4)}],
  'guard:樹':[3.4,0.739,.28,(x,t)=>{[[0,.62],[.5,.5],[.86,.85]].forEach(([d,n],i)=>{const f=[46,38,31][i];tn(x,t+d,[[0,.001],[n*.5,.5],[n,.001]],[[0,f],[n*.6,f*1.5],[n,f*1.2]],{w:'sawtooth',lp:640,p:[-.4,.4,0][i]});nz(x,t+d,[[0,.001],[n*.5,.4],[n,.001]],[[0,360],[n,520]],{q:6,am:[f*.7,.5,'sawtooth']})});play(x,'tom',t+.05,.6,{r:.85});nz(x,t+.4,[[0,.001],[.9,.26],[1.5,.17],[2.9,.001]],[[0,1500],[1.4,2300],[2.9,1500]],{q:.7,am:[5.3,.4]});[0,7,12].forEach((s,i)=>pl('qin',x,t+.75+i*.09,s-12,.35))}],
  'guard:鱗':[2,0.315,.2,(x,t)=>{let u=0;for(let i=0;i<30;i++){play(x,'scale:'+(i%3),t+u,.3+.5*i/30,{r:R(.85,1.15),p:-1+i/15});u+=.052*(1-i/46)}boom(x,t+u,120,62,.7,.7);play(x,'clang:0',t+u,.35,{r:.55,lp:1600});play(x,'rock:1',t+u,.6)}],
  'guard:誓':[3.8,0.0598,.5,(x,t)=>{choir(x,t,[-12,-5,0,7],3.4,.95,{at:.35,re:1.6});play(x,'drum',t,.5);[0,.3,.6].forEach((d,i)=>play(x,'bell',t+.25+d,.12,{r:[1.5,2,2.25][i],p:i-1,far:1}))}],
  'guard:命':[3.6,0.303,.3,(x,t)=>{beat(x,t,1);beat(x,t+.62,1.1);erhu(x,t+.5,[[-5,.5],[2,.4],[7,1.5]],.42,{p:0});nz(x,t+.35,[[0,.001],[1.5,.4],[3,.001]],[[0,260],[1.6,640],[3,300]],{ty:'lowpass',am:[12,.45,'triangle']});for(let i=0;i<12;i++)play(x,'pop:'+(i%3),t+.6+R(2.2),R(.05,.2),{p:W(),r:R(.6,1)})}],
  break:[3.2,0.429,0.26,(x,t)=>{boom(x,t,135,40,1.1,.9,{mid:.3});play(x,'snap',t,1.3,{r:.85,lp:3000});for(let i=0;i<52;i++){const d=R()**1.7*2.1;play(x,pk(['rock:0','rock:1','rock:2','clang:0','clang:1','glass:0','glass:1','scale:0']),t+.03+d,R(.35,1.1)*(1-d/2.5),{r:R(.6,1.25)*(1-d*.18),p:W(),lp:3400})}}],
  hold:[3.9,0.265,0.3,(x,t)=>{boom(x,t,84,46,1.3,.95,{atk:.012,mid:.12});play(x,'drum',t,1.1,{r:.85,lp:700});nz(x,t+.12,[[0,.001],[.4,2],[1.4,.7],[3.2,.001]],[[0,210],[.5,760],[1.5,380],[3.2,190]],{q:1.3});play(x,'flap',t+.35,1.5,{r:R(.95,1.1)});play(x,'bell',t,.5,{r:.75})}],
  rout:[4,0.242,.18,(x,t)=>{play(x,'run',t,1,{lp:[[0,2600],[3.7,420]]});crowd(x,t,'wail',5,.3,1.1,1.45,{gap:.35,lp:1700})}],
  quiet:[7,0.341,0.35,(x,t)=>{nz(x,t,[[0,.001],[1.4,.34],[2.8,.15],[4.4,.3],[7,.001]],[[0,260],[1.5,430],[2.8,290],[4.5,480],[7,240]],{q:2.4});nz(x,t,[[0,.001],[2,.14],[6.6,.001]],[[0,640],[3,520],[6.6,700]],{q:4,p:.4});[[1.1,0,.62],[1.62,1,.5],[4.1,0,.8]].forEach(([d,i,g])=>play(x,'crow:'+i,t+d,g,{r:R(.94,1.04),p:.5,far:d>4}))}],
  crack:[4.6,0.436,.42,(x,t)=>{
   // 像結冰的湖裂開：一連串從高往下掉的尖嘯，底下是天在低吼
   let u=0;for(let i=0;i<13;i++){const f=R(900,1700),g=.12+.3*i/13;tn(x,t+u,[[0,0],[.003,g],[.2,.001]],[[0,f],[.035,f*.42],[.2,f*.16]],{p:W()});play(x,'snap',t+u,g*.55,{r:R(1,1.6),p:W(),lp:2200,len:.2});u+=.12*(1-i/17)+R(.03)}
   boom(x,t+u,105,35,2.4,1);play(x,'snap',t+u,.8,{r:.6,lp:1500});[1000,1400].forEach((f,i)=>tn(x,t+u+.02,[[0,0],[.004,.3],[.7,.001]],[[0,f],[.08,f*.4],[.7,f*.1]],{p:i?.6:-.6}));tn(x,t,[[0,.001],[u,.3],[u+2.6,.001]],[[0,62],[u,50],[u+2.6,29]],{w:'sawtooth',lp:240});rumble(x,t+u,2.8,.9,130)}],
  up:[3.6,0.289,.4,(x,t)=>{play(x,'drum',t,.55);[0,3,5,7,10,12,15,19].forEach((s,i)=>pl('lute',x,t+i*.085,s,.4+.03*i,{p:-.5+i/8}));pl('qin',x,t,-12,.7);pl('harm',x,t+.72,24,.34);brass(x,t+.62,0,1.5,.16,{br:.5});brass(x,t+.62,7,1.5,.13,{br:.5});play(x,'bell',t+.7,.3,{r:2})}],
  page:[.4,0.0661,.05,(x,t)=>play(x,'page:'+(Math.random()*3|0),t,1,{r:R(.88,1.12),lp:2800})],
  seal:[1,0.263,.14,(x,t)=>{boom(x,t,175,78,.3,.7,{mid:.7});play(x,'thunk:1',t,1.2,{r:.85});play(x,'tick',t+.004,.45,{r:.7})}],
  heart:[2,0.217,.1,(x,t)=>{beat(x,t,1);beat(x,t+.92,.9)}],
  cry:[5.2,0.31,.6,(x,t)=>{crowd(x,t,'wail',8,.5,.78,1.08,{gap:.24,lp:950,far:1});nz(x,t,[[0,.001],[2,.25],[5,.001]],340,{q:1.2})}],
  bell:[2.2,0.134,.3,(x,t)=>[0,.42].forEach(d=>{tn(x,t+d,[[0,0],[.004,.5],[.95,.001]],1174.7,{w:'triangle'});tn(x,t+d,[[0,0],[.004,.3],[.65,.001]],1762)})],
  // 第一版就有的
  shake:[.8,0.654,.08,(x,t)=>{for(let i=0;i<9;i++)nz(x,t+i*.055+R(.02),[[0,1],[.018,.3],[.05,.001]],R(1300,2600),{q:5})}],
  thunder:[3.6,0.187,.35,(x,t)=>{play(x,'snap',t,.55,{r:.8,lp:2400});rumble(x,t,3.2,1.2,130,7);boom(x,t,90,36,1.6,.6)}],
  low:[3.2,0.165,.25,(x,t)=>{pl('qin',x,t,-7,.9);pl('qin',x,t+.05,-8,.55)}],
  pluckUp:[2.8,0.28,.25,(x,t)=>{pl('qin',x,t,12,.8);pl('qin',x,t+.12,19,.65)}],
  pluck:[4.2,0.28,.25,(x,t,[f,d])=>pl('qin',x,t+d,12*Math.log2(f/D),.8)],
  wood:[.4,0.162,.1,(x,t)=>{tn(x,t,[[0,.6],[.09,.001]],620,{w:'triangle'});tn(x,t,[[0,.45],[.12,.001]],310)}],
  coin:[.8,0.12,.12,(x,t,n)=>{for(let i=0;i<Math.min(5,1+Math.abs(+n||0)/12);i++)tn(x,t+i*.055,[[0,.6],[.12,.001]],R(1900,2700),{w:'triangle'})}]
 };
 const beat=(x,t,g)=>{for(const[d,f,v]of[[0,112,.95],[.21,146,.6]]){boom(x,t+d,f,f*.55,.3,v*g,{atk:.012,fall:.08,mid:.35});tn(x,t+d,[[0,0],[.012,v*g*.55],[.16,.001]],[[0,f*3.1],[.12,f*1.9]])}};

 // ===== 五、配樂 ===== 每種是 [音量,回音,()=>作曲的函式]；作曲的函式每次排一小段，回傳這段多長
 const MODE={yu:[0,3,5,7,10],shang:[0,2,5,7,10],zhi:[0,2,5,7,9],gong:[0,2,4,7,9]},deg=(m,i)=>MODE[m][(i%5+5)%5]+12*Math.floor(i/5);
 const motif=()=>{let p=pk([0,2,3,5]);const r=[];for(let i=pk([3,4,4,5,6]);i--;){r.push([p,pk([.5,1,1,1.5,2])]);p=cl(p+pk([-2,-1,-1,1,1,2]),-2,8)}r[r.length-1]=[pk([0,0,3,5]),3];return r};
 const vary=m=>{const r=m.map(n=>n.slice()),k=pk([-1,1,2,-2]),i=R(r.length-1)|0;if(R()<.5)r[i][0]=cl(r[i][0]+k,-2,9);else for(const n of r.slice(0,-1))n[0]=cl(n[0]+k,-2,9);if(R()<.4)r[r.length-1][0]=pk([0,3,5]);return r};
 // 萬劫的主題：開頭完整唱，東邊偶爾想起一句，末劫的鐘也敲它
 const THEME=[[[0,2],[3,1],[5,1]],[[7,4]],[[10,1.5],[7,.5],[5,1],[3,1]],[[5,4]],[[0,2],[3,1],[5,1]],[[12,2.5],[10,.5],[7,1]],[[5,1],[3,1],[0,1],[-2,1]],[[0,4]]];
 const MOOD={
  // 東：古琴一句，簫一句，空一陣。同一個動機變著彈，八九句換一個調式
  e:[1,.42,x=>{let m=pk(['yu','shang','zhi']),n=0,mo,k='qin';const GO={qin:['qin','qin','xiao','xiao','harm','rest'],xiao:['qin','qin','rest','xiao'],harm:['qin','qin','rest'],rest:['qin','qin','xiao','harm']};
   return t=>{const b=R(.8,1);if(n&&n%9===0)m=pk(Object.keys(MODE).filter(q=>q!==m));mo=n%5?vary(mo):n&&R()<.35?[[0,2],[1,1],[2,1],[3,3]]:motif();if(n)k=pk(GO[k]);n++;let u=t;
    if(k==='rest'){if(R()<.6)pl('qin',x,t,-12,.45,{vib:1});return R(2.4,4.2)}
    if(k==='harm'){let p=pk([5,7,8]);for(let i=pk([4,5,6,7]);i--;){pl('harm',x,u,deg(m,p),R(.3,.42),{p:R(-.25,.25)});u+=b*pk([.5,.5,.5,1]);p=cl(p+pk([-2,-1,1,1,2]),5,12)}pl('qin',x,u+.1,-12,.45);return u-t+R(2.4,3.4)}
    if(k==='xiao'){const ns=mo.map(([p,d],i)=>[deg(m,cl(p+5,3,10)),d*b*(i===mo.length-1?1.15:1.35)]);pl('qin',x,t,-12,.45);const T=xiao(x,t+.35,ns,.23);if(T>4)pl('qin',x,t+T*.55,pk([-5,-12,0]),.34);return T+R(1.6,2.8)}
    mo.forEach(([p,d],i)=>{const s=deg(m,p),end=i===mo.length-1,o={p:R(-.12,.12)};if(d>=1&&R()<.45)o.from=pk([-2,-1,-2]);if(d>=1.5&&R()<.65)o.vib=1;if(end&&R()<.4)o.go=[deg(m,p-1),R(1.1,1.4)];pl('qin',x,u,s,R(.6,.85),o);if(!i||(end&&R()<.6))pl('qin',x,u+.03,s>4?-5:-12,.5);u+=d*b*R(.93,1.08)});return u-t+R(.8,2)}}],
  // 西：魯特琴分解和弦，管風琴托著。八小節一段，段與段之間換織體、換和聲
  w:[1,.36,x=>{const C={i:[-12,-5,0,3,7,12],IV:[-7,0,5,9,12,17],VII:[-14,-2,5,10,14,17],III:[-9,-2,3,7,10,15],v:[-5,2,7,10,14,19],VI:[-4,3,8,12,15,20],iv:[-7,0,5,8,12,17],V:[-5,2,7,11,14,19]},
    PR=['i VII i v i VII IV i','i IV i VII III VII v i','i III VII IV i IV v i','i v IV i III VII v i','i VI III VII i iv V i','i VII VI v i iv V i'],AR=[[0,2,3,4,3,2,4,3],[0,3,2,4,3,5,4,2],[0,2,4,2,3,2,4,3],[0,4,3,2,3,4,5,4],[0,2,3,5,4,3]];
    let sec=0,bar=8,pg,ar,q,tex='',mel=12;return t=>{if(bar>7){bar=0;pg=pk(PR).split(' ');ar=pk(AR);q=60/R(64,76);tex=sec?pk(['lute','both','organ','song','song','both'].filter(z=>z!==tex)):'lute';if(sec++)return R(1.2,2.6)}
     const ch=C[pg[bar]],last=bar===7,L=ar.length/2*q*(last?1.5:1);
     if(tex!=='lute'&&tex!=='song'||(tex==='song'&&bar>3))organ(x,t,tex==='organ'?[ch[0],ch[2],ch[3],ch[4]]:[ch[1],ch[2],ch[3]],L,tex==='organ'?.085:.05);
     if(last)ch.slice(0,5).forEach((s,i)=>pl('lute',x,t+i*.07,s,.55-.04*i,{p:-.2}));
     else if(tex==='organ'){if(bar%2)[4,3,2].forEach((c,i)=>pl('lute',x,t+q*(1+i*.5),ch[c],.36,{p:.25}))}
     else if(tex==='song'){pl('lute',x,t,ch[0],.5,{p:-.2});pl('lute',x,t+L/2,ch[2],.32,{p:-.2});let u=0;while(u<L-.05){const d=pk(u%q<.01?[q,q,q/2,q*1.5]:[q/2]),sc=[0,2,3,5,7,9,10],on_=u<.05||R()<.5,o=on_?ch.slice(2).map(s=>s>16?s-12:s).concat(ch.slice(2).map(s=>s<8?s+12:s)):sc.concat(sc.map(s=>s+12));mel=o.filter(s=>s>=5&&s<=22).sort((g,h)=>Math.abs(g-mel-R(-3,3))-Math.abs(h-mel-R(-3,3)))[0]||12;pl('lute',x,t+u,mel,R(.5,.66),{p:.15});u+=d}}
     else ar.forEach((c,i)=>pl('lute',x,t+i*q/2+R(.012),ch[c],(i%4?.34:.5)+R(.08),{p:c>3?.2:-.2}));
     bar++;return L}}],
  // 大戰：T 從零爬到一（大約一分半），鼓變密、弦往上擠；到頂以後喘兩小節，再從中段往上
  war:[1,.24,x=>{let T=0,b=0,rest=0;const P=['X.......x.......','X.....x.X...x...','X..x..x.X..x..x.','X..x..x.X.x.X.xx','X.xxX.x.X.xxXxxx'],H=[[[-12,2.4],[-5,1.6]],[[-12,1.6],[-11,.8],[-12,1.8]],[[-5,1.4],[-4,1],[-7,1.8]],[[-12,1],[-9,1],[-10,2]]];
   return t=>{const s=60/(80+20*T)/4,L=16*s;if(rest){rest--;hit(x,t,.8);if(!rest){T=.42;for(let i=8;i<16;i++)hit(x,t+i*s,.12+.05*(i-8),'tom')}else brass(x,t+4*s,-12,L*.8,.2,{br:.35});strs(x,t,[-12,-5],L*1.05,.075,{lp:420,at:.4});return L}
    const l=cl(T*5|0,0,4),pt=b%2?P[Math.max(0,l-(R()<.4))]:P[l],up=Math.floor(T*9);
    for(let i=0;i<16;i++){const c=b%4===3&&i>11&&T>.3?'r':pt[i];if(c==='X')hit(x,t+i*s,(i?.62:.85)+.1*T);else if(c==='x')hit(x,t+i*s+R(.006),R(.26,.4)+.12*T,'tom');else if(c==='r')hit(x,t+i*s,.2+.1*(i-12),'tom')}
    if(b%2===0)strs(x,t,[-12,up,T>.45?up+1:up-5],L*2.12,.055+.05*T,{lp:430+900*T,trem:T>.35?T:0,at:1.4,re:.9});
    if(b%4===2){let u=t;for(const[h,d]of pk(H)){brass(x,u,h,d*s*4*.98,.15+.09*T,{br:.35+.45*T});u+=d*s*4}}
    b++;T+=1/34;if(T>1.1)rest=2;return L}}],
  // 悲：胡琴拉一句停一句，低弦墊著，換和弦的地方古琴點一下
  sad:[1,.5,x=>{const C=[[-24,-12,-5,3],[-16,-9,-4,0],[-19,-7,-2,5],[-17,-10,-5,2],[-21,-9,-2,3]],P=[[[12,2],[10,1],[7,1],[5,3]],[[7,1.5],[10,.5],[12,2],[10,1],[7,3]],[[3,1],[5,1],[7,2],[5,1],[3,1],[0,3]],[[15,2],[12,1],[10,1],[12,4]],[[0,1],[3,1],[5,1.5],[7,.5],[3,1],[0,3]],[[10,1.5],[7,.5],[5,1],[3,1],[5,2],[0,3]],[[12,1],[15,1],[17,2],[15,.5],[12,1.5],[10,3]]];let n=0,c=0,pv=-1;
   return t=>{const b=R(.95,1.12);c=n%5===4?3:n%5===0?0:pk([0,1,2,3,4].filter(i=>i!==c));const ch=C[c];pl('qin',x,t,ch[1],.5,{vib:1});let T;
    if(n%4===3){T=R(5,6.5);let u=t+1.4;for(const i of[2,3,2]){pl('qin',x,u,ch[i]+(R()<.4?12:0),.36,{from:R()<.5?-2:0,vib:1});u+=R(.9,1.4)}}
    else{let i;do i=R(P.length)|0;while(i===pv);pv=i;const up=R()<.3?-12:0;T=erhu(x,t+R(.7,1.2),P[i].map(([s,d])=>[s+up+(up&&s<3?12:0),d*b]),up?.19:.15,{p:-.1})+R(2,3.4);if(R()<.5)pl('qin',x,t+T*.5,ch[2],.32)}
    strs(x,t,ch.slice(1),T+1.8,.034,{lp:480,at:2.2,re:2.2});n++;return T}}],
  // 權謀、命劫：悶撥的五拍七拍，半音和三全音，偶爾一塊木頭響，上面一條不肯停的弦
  tense:[1,.34,x=>{const S=[-12,-11,-6,-5,-2,0,1];let n=0,fig;return t=>{const e=.29,k=pk([5,7,7,8]);if(n%3===0)fig=Array.from({length:8},(_,i)=>i?pk(S):-12);
    for(let i=0;i<k;i++)if(!i||R()<.68)pl('mute',x,t+i*e,fig[i],i?R(.36,.6):.85,{p:i%2?.3:-.3});
    if(n%2===0){hit(x,t,.5);hit(x,t+.24,.3)}if(R()<.45)play(x,'tick',t+e*pk([2,3,5]),R(.14,.26),{p:W()*.7,far:1,r:R(.7,1)});
    if(n%4===1){const s=pk([12,13,18]);strs(x,t,[s,s+1],R(6,8),.022,{lp:1100,trem:.5,at:3,re:2.5});strs(x,t,[-24,-23],7,.05,{lp:240,at:2.5,re:2.5})}
    if(n%7===6)pl('qin',x,t+k*e*.6,pk([-11,-6]),.55,{go:[-12,.7]});n++;return k*e+(R()<.35?R(.6,1.7):0)}}],
  // 末劫：很低的嗡鳴，遠處的鐘，像人的和聲
  last:[1,.6,x=>{const C=[[-12,-5,0],[-16,-4,0],[-12,-4,1],[-14,-5,2],[-11,-4,3],[-19,-7,0]],Q=[0,3,5,7,5,10,7,3];let n=0,c=0;return t=>{const L=R(8,11);c=n?pk([0,1,2,3,4,5].filter(i=>i!==c)):0;
    [[-24,.3],[-23.94,.22],[-12,.14],[-5,.06]].forEach(([s,g])=>tn(x,t,[[0,0],[3,g*.62],[L,g*.62],[L+3,0]],N(s),{w:s<-20?'triangle':'sine'}));nz(x,t,[[0,.001],[L*.5,.2],[L+2,.001]],[[0,130],[L*.5,R(200,330)],[L+2,120]],{ty:'lowpass',b:'brown'});
    if(n)choir(x,t+.5,C[c].map(s=>s+(n%5===4?12:0)),L+2.5,.105,{vo:n%3===2?'a':'o',at:3.4,re:3.6});
    let u=t+R(.5,2);for(let i=0;i<(n%2?1:2);i++){play(x,'bell',u,R(.16,.24),{r:2**((Q[(n+i)%8]-(n%4===1?12:5))/12),lp:900,far:1,p:R(-.6,.6)});u+=R(3.5,5)}
    if(n%4===3)boom(x,t+L*.6,46,30,3,.1,{atk:.4,far:1});n++;return L}}],
  // 開頭：主題四種唱法輪流，中間空一口氣
  title:[1,.46,x=>{let v=0,bar=0;const BS=[-12,-5,-9,-7,-12,-4,-7,-12];return t=>{const b=.98,L=4*b;if(bar===8){bar=0;v++;pl('harm',x,t,24,.3);pl('harm',x,t+.5,19,.25);return R(2.8,3.8)}
    const k=v%4,ns=THEME[bar],B_=BS[bar];let u=t;
    if(k===0||k===2)for(const[s,d]of ns){pl('qin',x,u,s+(k===2?12:0),R(.62,.8),{vib:d>=2,from:d>=2&&R()<.5?-2:0,p:.1});if(d>=4)pl('harm',x,u+2*b,s+12,.2);u+=d*b}
    else if(bar%2===0){const m=ns.concat(THEME[bar+1]).map(([s,d])=>[s+12,d*b]);(k===1?xiao:erhu)(x,t,m,k===1?.25:.14,{p:.1})}
    pl('qin',x,t,B_,.55);if(k)[2,3,1].forEach((i,j)=>pl('qin',x,t+b*(1+j),B_+[0,7,12,k===1?19:15][i],.26,{p:-.25}));
    if(k>1&&bar%2===0)organ(x,t,[B_,B_+12],2*L,.04);if(k===3)strs(x,t,[B_,0,7],L*1.3,.028,{lp:520,at:1.6,re:1.4});
    if(bar%4===0)play(x,'bell',t+.05,.15,{r:pk([.75,1]),far:1,lp:1200});if(!(bar%4))tn(x,t,[[0,0],[4,.1],[4*L,.1],[4*L+3,0]],N(-24),{w:'triangle'});bar++;return L}}]
 };
 const band=new Map(),live=new Set(),last={},LOOK=1.7;
 // 每三分之一秒看一眼，把接下來一秒多要響的先排好；畫面再卡也不會斷
 const pump=()=>{clearTimeout(pumpT);if(!a||!on||document.hidden)return;const n=a.currentTime;for(const[k,m]of band){if(m.die&&n>m.die){cut(m.x,.05);band.delete(k);continue}if(m.next<n)m.next=n+.08;for(let i=0;i<12&&m.next<n+LOOK&&!(m.die&&m.next>m.die);i++){let d=1;try{d=m.f(m.next)}catch(e){}m.next+=Math.max(.2,d||1)}}if(band.size)pumpT=setTimeout(pump,330)};
 // 換配樂：舊的淡出、新的淡入；還沒淡完又換回來就接著放，不重來
 const swap=()=>{if(!a||!on||document.hidden)return;const n=a.currentTime,d=cur==='war'?1.2:2.6;for(const[k,m]of band)if(k!==cur&&!m.die){ramp(m.x.m.gain,0,d);ramp(m.x.s.gain,0,d);m.die=n+d+.1}
  if(cur){const o=MOOD[cur],m=band.get(cur);if(m){if(m.die){m.die=0;ramp(m.x.m.gain,o[0],1.5);ramp(m.x.s.gain,o[0],1.5)}}else{const x=grp(0,o[1],mus,musW);ramp(x.m.gain,o[0],cur==='war'?1:2.2);ramp(x.s.gain,o[0],2.2);band.set(cur,{x,f:o[2](x),next:n+.12,die:0})}}pump()};
 let dEnd=0;const duck=(v,d,h,u)=>{const n=a.currentTime,e=Math.max(n+d+h,dEnd);dEnd=e;for(const p of[mus.gain,musW.gain]){const q=Math.min(hold(p),v);p.linearRampToValueAtTime(q,n+d);p.setValueAtTime(q,e);p.linearRampToValueAtTime(1,e+u)}};
 const res=()=>{try{const p=a.resume();p&&p.catch&&p.catch(()=>{})}catch(e){}};
 const wake=()=>{if(!a)return;clearTimeout(slpT);if(on&&!document.hidden){woke=performance.now();if(a.state!=='running')res();ramp(out.gain,1,.15);swap();return}
  clearTimeout(pumpT);ramp(out.gain,0,.12);slpT=setTimeout(()=>{for(const m of band.values())cut(m.x,0);band.clear();for(const x of[...live])cut(x,0);dEnd=0;for(const p of[mus.gain,musW.gain]){hold(p);p.setValueAtTime(1,a.currentTime)}try{const p=a.suspend();p&&p.catch&&p.catch(()=>{})}catch(e){}},260)};
 const init=()=>{if(a)return;try{
  a=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});
  // 全部 → 削掉刺耳的高頻 → 壓縮器 → 柔性限幅（不管多少聲音疊在一起，最大就是 .92）→ 開關
  out=gain(1,a.destination);const sh=a.createWaveShaper(),c=a.createDynamicsCompressor(),hs=filt('highshelf',5000);hs.gain.value=-9;c.threshold.value=-15;c.knee.value=10;c.ratio.value=8;c.attack.value=.003;c.release.value=.2;
  sh.curve=curve(x=>{const y=Math.abs(x)*2.5;return Math.sign(x)*(y<.6?y:.6+.32*Math.tanh((y-.6)/.32))});try{sh.oversample='2x'}catch(e){}
  pre=gain(1);pre.connect(hs);hs.connect(c);c.connect(gain(.4,sh));sh.connect(out);
  fxb=gain(1,pre);mus=gain(1,pre);revG=gain(.9,pre);const cv=a.createConvolver(),hp=filt('highpass',130,.6,cv);send=gain(1,hp);musW=gain(1,send);cv.connect(revG);
  revG.ir=()=>{const sr=a.sampleRate,n=2*sr|0,b=a.createBuffer(2,n,sr);const u=Math.exp(-2.4/sr),w=Math.exp(-3.2/sr);for(let q=0;q<2;q++){const d=b.getChannelData(q);let y=0,k=.5,e=1;for(let i=0;i<n;i++){y+=(.1+k)*(W()-y);d[i]=y*e*Math.min(1,i/sr/.02);k*=u;e*=w}for(const e of[.017,.029,.041,.057])d[(e+q*.004)*sr|0]+=.5*W()}cv.buffer=b};
  if(cur===null)cur='e';
  document.addEventListener('visibilitychange',wake);addEventListener('pageshow',wake);addEventListener('pagehide',()=>{try{a.suspend()}catch(e){}});
  // 手機來電、切出去之後聲音可能被系統停掉，碰一下畫面就接回來
  for(const e of['pointerdown','touchend','keydown'])addEventListener(e,()=>{if(on&&!document.hidden&&a.state!=='running')res()},{passive:true,capture:true});
  wake();setTimeout(()=>warm(WARM.slice()),30)}catch(e){a=null}};
 const fx=(n,arg)=>{if(typeof n!=='string'||!Object.prototype.hasOwnProperty.call(FX,n)||!a||!on||document.hidden)return;
  if(a.state!=='running'){res();if(performance.now()-woke>1500)return} // 還沒真的開聲就別排隊，免得一開全部一起響
  try{const f=FX[n],t=a.currentTime,l=[...live];if(n!=='pluck'){if(t-(last[n]??-9)<.06)return;last[n]=t;const s=l.filter(x=>x.n===n);if(s.length>1)cut(s[0],.12)}if(l.length>11)cut(l[0],.12);
   if(n==='hush'){for(const x of l)cut(x,.1);duck(.02,.12,2,1.4);ramp(revG.gain,.08,.12);revG.gain.linearRampToValueAtTime(.08,t+.5);revG.gain.linearRampToValueAtTime(.9,t+.75)}
   else if(n.startsWith('cast'))duck(.12,.3,1.9,2.4);else if(n==='break'||n==='crack')duck(.3,.05,.9,1.6);
   const x=grp(f[1],f[2],fxb,send);x.n=n;live.add(x);x.tm=setTimeout(()=>cut(x,.3),(f[0]+.6)*1e3);f[3](x,t+.012,arg)}catch(e){}};
 return{init,fx,
  mood(n){n=n==null?'':n;if(n!==''&&!Object.prototype.hasOwnProperty.call(MOOD,n)||n===cur)return;cur=n;swap()},
  stop(only){if(a)for(const x of[...live])cut(x,.1);if(only)return;cur='';if(a){for(const m of band.values())cut(m.x,.25);band.clear();clearTimeout(pumpT)}},
  toggle(){init();on=!on;wake();return on},
  shake(){fx('shake')},thunder(){fx('thunder')},low(){fx('low')},pluckUp(){fx('pluckUp')},wood(){fx('wood')},bell(){fx('bell')},coin(n){fx('coin',n)},
  pluck(f,t=0){if(f>20&&f<5000)fx('pluck',[f,Math.max(0,+t||0)])}}
})();
