{
const $=i=>document.getElementById(i),cvs=$('view'),PI=Math.PI;
const KEY='fifty-nights-1';let DB={done:{},cur:null,all:false,mute:false};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}};
try{Object.assign(DB,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}

// ── 畫面
let ren;try{ren=new THREE.WebGLRenderer({canvas:cvs,antialias:true})}catch(e){$('home').querySelector('p').textContent='這個瀏覽器無法啟動 WebGL，3D 場景不能顯示。請換一個瀏覽器，或開啟硬體加速。'}
if(ren){ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false}
const cam=new THREE.PerspectiveCamera(66,1,.04,40);cam.rotation.order='YXZ';
let L=null,W=null,mode='home',focus=null,yaw=0,pitch=0,sel=null,walk=null,camT=null,time=0,play=0,hintN=0,hintKey='',wrong=0,deep=0;
const size=()=>{const w=innerWidth,h=innerHeight;ren&&ren.setPixelRatio(Math.min(devicePixelRatio||1,1.75));ren&&ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?78:66;cam.updateProjectionMatrix()};
addEventListener('resize',size);size();

// ── 聲音
let ac,mst,noiseB,loops={};
const AU=()=>{if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();mst=ac.createGain();mst.gain.value=DB.mute?0:.5;mst.connect(ac.destination);noiseB=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){return null}}if(ac.state=='suspended')ac.resume();return ac};
const osc=(f,t,d,v,ty)=>{if(!AU())return;const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=ty||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(mst);o.start(s);o.stop(s+d+.02)};
const nz=(t,d,v,f,q)=>{if(!AU())return;const b=ac.createBufferSource(),g=ac.createGain(),fl=ac.createBiquadFilter(),s=ac.currentTime+t;b.buffer=noiseB;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q||.8;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);b.connect(fl).connect(g).connect(mst);b.start(s,Math.random());b.stop(s+d)};
const loop=(n,on,f,v,q)=>{if(!on){if(loops[n]){loops[n].stop();delete loops[n]}return}if(loops[n]||!AU())return;const b=ac.createBufferSource(),g=ac.createGain(),fl=ac.createBiquadFilter();b.buffer=noiseB;b.loop=true;fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q||.5;g.gain.value=v;b.connect(fl).connect(g).connect(mst);b.start();loops[n]=b};
const SFX={key:()=>osc(880,0,.07,.12,'square'),tick:()=>nz(0,.05,.5,2600,3),switch:()=>{nz(0,.04,.7,1800,2);nz(.05,.04,.4,900,2)},open:()=>{nz(0,.35,.35,420,1);osc(95,.05,.25,.12,'triangle')},close:()=>{nz(0,.12,.6,240,1);osc(70,.02,.15,.3,'triangle')},bad:()=>{osc(170,0,.2,.16,'square');osc(130,.13,.25,.16,'square')},unlock:()=>{nz(0,.07,.8,1400,2);[523,659,784].forEach((f,i)=>osc(f,.12+i*.09,.5,.16))},take:()=>{osc(620,0,.1,.14);osc(930,.07,.18,.12)},book:()=>nz(0,.18,.35,900,.8),page:()=>nz(0,.22,.3,2400,.7),cloth:()=>nz(0,.3,.28,700,.6),stone:()=>nz(0,.4,.5,180,1.2),bell:()=>[440,880,1108,1320].forEach((f,i)=>osc(f,0,1.8,.12/(i+1))),lever:()=>{nz(0,.1,.6,700,2);nz(.22,.12,.7,350,1.5)},fire:()=>nz(0,.4,.4,1700,.7),steam:()=>nz(0,.9,.5,3200,.6),win:()=>[392,523,659,784,1046].forEach((f,i)=>osc(f,i*.13,.9,.16)),step:()=>nz(0,.07,.13,220,1)};
const sfx=n=>SFX[n]&&SFX[n]();
const say=s=>{try{if(DB.mute)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='zh-TW';u.rate=.75;speechSynthesis.speak(u)}catch(e){}};

// ── 訊息
let tT;const msg=s=>{const t=$('toast');t.textContent=s;t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,3400)};
const sub=s=>{$('sub').hidden=!s;$('sub').textContent=s||''};
let morseT;const MO=['－－－－－','·－－－－','··－－－','···－－','····－','·····','－····','－－···','－－－··','－－－－·'];
const A={sfx,msg,tw:null,toggle:id=>{const s=L.spots[id],pr={'desk.d0':'desk.d1','desk.d1':'desk.d0','desk.d2':'desk.d3','desk.d3':'desk.d2'}[id];if(L.toggle(id)&&s.open&&pr&&L.spots[pr].open)L.toggle(pr);sfx(s.open?'open':'close')},wrong(){},note:f=>{osc(f,0,1.4,.3,'triangle');osc(f*2,0,.7,.07)},tone:n=>{osc([941,697,697,697,770,770,770,852,852,852][n],0,.13,.12);osc([1336,1209,1336,1477,1209,1336,1477,1209,1336,1477][n],0,.13,.12)},
 water:on=>loop('water',on,1500,.22,.5),wind:on=>loop('wind',on,500,.16,.4),
 radio(sc,on){clearInterval(morseT);loop('static',on&&!sc,1900,.1,.4);if(!on){sub('');return}if(!sc){sub('沙沙……只有雜訊');return}
  if(sc.morse){const s=sc.d.split('').map(x=>MO[x]);sub('嘀嗒聲：'+s.join('　／　'));const go=()=>{let t=0;s.forEach(m=>{[...m].forEach(c=>{const d=c=='·'?.09:.27;osc(700,t,d+.02,.16);t+=d+.09});t+=.4})};go();morseT=setInterval(go,11000)}
  else{sub('「數字是……'+sc.d.split('').join('、')+'。」');say(sc.d.split('').join('，'));sc.d.split('').forEach((x,i)=>osc(400+x*40,i*.35,.2,.05))}},
 dial(up){if(up){sub('嘟——（請撥分機號碼，再按 OK）');osc(440,0,1.2,.1);osc(350,0,1.2,.1)}else sub('')},
 phone(d){[0,.5].forEach(t=>osc(425,t,.3,.1));const me=L;setTimeout(()=>{if(L!=me||mode!='play')return;if(d){sub('「請記下：'+d.split('').join('、')+'。」');say(d.split('').join('，'))}else sub('「您撥的分機沒有回應。」')},900)},
 door:()=>doorClick()};

// ── 縮圖與 3D 檢視
let r2,s2,c2,held;const thumbs={};
const r2init=()=>{if(r2)return;const c=document.createElement('canvas');c.id='spin';r2=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true});r2.outputEncoding=THREE.sRGBEncoding;s2=new THREE.Scene();s2.add(new THREE.HemisphereLight('#fff4e4','#8a6a58',1));const d=new THREE.DirectionalLight('#fff',1.1);d.position.set(1,2,1.5);s2.add(d);c2=new THREE.PerspectiveCamera(30,1,.01,5);
 let p=null;c.onpointerdown=e=>{p=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!p||!held)return;held.rotation.y+=(e.clientX-p[0])*.012;held.rotation.x+=(e.clientY-p[1])*.012;p=[e.clientX,e.clientY];draw2()};c.onpointerup=()=>p=null};
const draw2=()=>r2.render(s2,c2);
const hold=(it,w,h)=>{r2init();if(held)s2.remove(held);const g=W.makeItem(it),b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length()/2;g.position.sub(c);held=new THREE.Group();held.add(g);s2.add(held);r2.setSize(w,h,false);c2.aspect=w/h;c2.updateProjectionMatrix();const flat=['note','photo','ticket'].includes(it.kind);c2.position.set(0,flat?1:.62,flat?.25:.8).setLength(r/Math.sin(.262)*1.02);c2.lookAt(0,0,0);draw2()};
const thumb=it=>{const k=L.n+it.id+(it.rev?1:0)+(it.torn||'')+(it.power?1:0);if(!thumbs[k]){hold(it,128,118);thumbs[k]=r2.domElement.toDataURL()}return thumbs[k]};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ── 背包
function inv(){const b=$('inv');b.textContent='';const a=L.inv();if(!a.length){const e=document.createElement('em');e.textContent='背包是空的。四處翻翻看。';b.append(e)}
 a.forEach(it=>{const n=document.createElement('button'),i=new Image(),s=document.createElement('span');i.src=thumb(it);i.alt='';s.textContent=it.name;n.append(i,s);n.setAttribute('aria-pressed',sel==it.id);n.onclick=()=>pickInv(it.id);b.append(n)});saveCur()}
function pickInv(id){AU();if(sel&&sel!=id){const a=sel;if(L.combine(a,id)){sfx('unlock');sel=null;inv();const k=L.items[id].at=='inv'?id:a;show(k);return}}if(sel==id){sel=null;inv();return}sel=null;show(id)}
function show(id){const it=L.items[id];const doc=it.body&&L.readable(it),blank=it.hid&&!it.rev;let h='<h2>'+esc(it.name)+'</h2>';
 if(it.tag)h+='<p><b>'+esc(it.tag)+'</b></p>';if(it.ev!=null)h+='<p><b>證物</b></p>';
 h+='<div id="hold"></div>';
 if(doc)h+='<div class="paper">'+it.body+'</div>';else if(blank){if(it.hid=='mirror')h+='<div class="paper flip" aria-hidden="true">'+it.body+'</div>';h+='<p style="margin-top:14px">'+it.hint+'</p>'}else h+='<p>'+esc(it.desc||'')+'</p>';
 if(it.half)h+='<p style="margin-top:14px">只有半張。找到另一半後，拿起其中一張再點另一張。</p>';
 const use=it.ev==null&&(!doc||it.half);
 h+='<div class="row">'+(it.tool=='uv'&&it.power?'<button class="go" id="mUv">'+(L.uvOn?'關閉手電筒':'打開手電筒')+'</button>':'')+(use&&!(it.tool=='uv'&&it.power)?'<button class="go" id="mUse">拿在手上使用</button>':'')+'<button id="mX">收進背包</button></div>';
 modal(h);const paperish=['note','photo','ticket'].includes(it.kind);if(!paperish||!doc&&!blank){hold(it,600,460);$('hold').append(r2.domElement)}
 $('mX').onclick=close;if($('mUse'))$('mUse').onclick=()=>{sel=id;close();inv();msg('手上拿著「'+it.name+'」。點選場景中的物品，或背包裡的另一件道具。')};
 if($('mUv'))$('mUv').onclick=()=>{L.uvOn=!L.uvOn;W.uvUpdate();sfx('switch');close();msg(L.uvOn?(L.lightsOn?'紫光亮了，但房間太亮。先關掉門邊的電燈。':'紫光在黑暗中散開。'):'手電筒關掉了。')}}

// ── 視窗
let onClose=null,last;
function modal(h,wide,cb){last=last||document.activeElement;$('card').innerHTML=h;$('card').className=wide?'wide':'';$('modal').hidden=false;$('modal').scrollTop=$('card').scrollTop=0;onClose=cb||null;$('card').focus();keys={}}
function close(){$('modal').hidden=true;$('card').innerHTML='';const c=onClose;onClose=null;if(last&&last.isConnected)last.focus();last=null;if(c)c()}
let locked=false;$('modal').onpointerdown=e=>{if(e.target==$('modal')&&!locked)close()};
const who=n=>'<div class="who">'+CASES[n-1][2].map(s=>'<div><b>'+s[0]+'</b><small>'+s[1]+'</small><i>「'+s[2]+'」</i></div>').join('')+'</div>';
const chOf=n=>CHAPTERS[Math.floor((n-1)/5)];
const open=n=>DB.all||n==1||DB.done[n-1]||DB.done[n];

function brief(n){const c=CASES[n-1];locked=true;modal('<h2>第 '+n+' 夜：'+c[0]+'</h2><p><b>'+chOf(n)[1]+'</b></p><p>'+c[1]+'</p><h3>他們是這麼說的</h3>'+who(n)+'<div class="row"><button class="go" id="mGo">進入現場</button></div>',1,()=>{locked=false});$('mGo').onclick=()=>{AU();close();cvs.focus();if(n==1)msg('拖曳轉動視角，W A S D 或點地板移動，點擊物品操作。')}}
function notes(){const f=L.ev.filter(e=>e.at=='inv'),d=L.inv().filter(i=>i.ev==null&&i.body&&L.readable(i));modal('<h2>案件筆記</h2><p>'+CASES[L.n-1][1]+'</p><h3>證詞</h3>'+who(L.n)+'<h3>證物 '+f.length+'／3</h3>'+(f.length?'<div class="who">'+f.map(e=>'<div><b>'+e.name+'</b><i>'+e.body+'</i></div>').join('')+'</div>':'<p>還沒有找到證物。</p>')+(d.length?'<h3>線索</h3><div class="who">'+d.map(e=>'<div><b>'+e.name+'</b><i>'+e.body+'</i></div>').join('')+'</div>':'')+'<div class="row"><button class="go" id="mX">回到現場</button></div>',1);$('mX').onclick=close}
function hint(){const h=L.hint(),k=h[0]+h[1];if(k!=hintKey){hintKey=k;hintN=0}else hintN=Math.min(2,hintN+1);if(hintN==2)deep++;const st=L.steps.find(s=>!s.solved),auto=hintN==2&&st&&(st.type=='slide'||st.type=='lights')&&st.ready;
 modal('<h2>提示</h2>'+h.slice(0,hintN+1).map(x=>'<p>'+x+'</p>').join('')+'<div class="row">'+(hintN<2?'<button id="mMore">'+(hintN==1?'直接告訴我做法（扣一顆星）':'再多一點')+'</button>':'')+(auto?'<button id="mAuto">幫我完成這個機關</button>':'')+'<button class="go" id="mX">知道了</button></div>');$('mX').onclick=close;if($('mMore'))$('mMore').onclick=hint;if($('mAuto'))$('mAuto').onclick=()=>{close();L.objs[st.obj].auto();L.enter(st.type,st.ans)}}
function select(){modal('<h2>選擇案件</h2><p>已偵破 '+Object.keys(DB.done).length+'／50 案。</p>'+CHAPTERS.map((c,i)=>'<div class="ch"><div><b>'+c[0]+'</b><small>'+c[1]+'</small></div><div class="lv">'+[1,2,3,4,5].map(j=>{const n=i*5+j,d=DB.done[n];return '<button data-n="'+n+'" title="'+CASES[n-1][0]+'" '+(open(n)?'':'disabled ')+'class="'+(d?'dn':'')+'">'+n+'<small>'+(d?'★'.repeat(d.s)+'☆'.repeat(3-d.s):open(n)?'未破案':'未開放')+'</small></button>'}).join('')+'</div></div>').join('')+'<div class="row"><button class="go" id="mX">返回</button><button id="mAll">'+(DB.all?'恢復依序開放':'開放全部案件')+'</button></div>',1);
 $('mX').onclick=close;$('mAll').onclick=()=>{DB.all=!DB.all;store();select()};$('card').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{close();start(+b.dataset.n)})}
function how(){modal('<h2>操作說明</h2><div class="who"><div><b>移動</b><i>W A S D 或方向鍵，也可以直接點地板走過去。</i></div><div><b>環顧</b><i>按住畫面拖曳。</i></div><div><b>操作</b><i>點擊物品。精細的機關會先靠近，再點按鈕、轉輪、指針或開關。</i></div><div><b>使用道具</b><i>點背包裡的道具，選「拿在手上使用」，再點場景中的目標或另一件道具。</i></div><div><b>破案</b><i>找齊三件證物、打開出口，指認犯人並選出揭穿謊言的那件證物。</i></div><div><b>離開近看</b><i>按 Esc、「退後一步」或移動鍵。</i></div></div><div class="row"><button class="go" id="mX">明白了</button></div>',1);$('mX').onclick=close}
function menu(){modal('<h2>選單</h2><div class="row"><button class="go" id="mX">繼續調查</button><button id="mCase">選擇案件</button><button id="mHow">操作說明</button><button id="mRe">重新開始本案</button><button id="mMu">'+(DB.mute?'開啟聲音':'關閉聲音')+'</button><button id="mHome">回到首頁</button></div>');$('mX').onclick=close;$('mCase').onclick=select;$('mHow').onclick=how;$('mRe').onclick=()=>{const n=L.n;close();DB.cur=null;start(n)};$('mMu').onclick=()=>{DB.mute=!DB.mute;if(mst)mst.gain.value=DB.mute?0:.5;store();menu()};$('mHome').onclick=()=>{close();home()}}

// ── 指認
function doorClick(){if(!L.exit){sfx('bad');msg(L.objs.door.pad?'門上了密碼鎖。需要四位數密碼。':L.items.exit&&L.items.exit.at=='inv'?'從背包拿起出口鑰匙，再點門。':'門鎖得很緊，需要出口鑰匙。');return}const m=3-L.evFound();if(m){msg('還有 '+m+' 件證物沒找到，現在離開無法定罪。');return}accuse()}
function accuse(){const c=CASES[L.n-1];let a=-1,b=-1;modal('<h2>誰在說謊？</h2><h3>指認犯人</h3><div class="who" id="aW">'+c[2].map((s,i)=>'<button data-i="'+i+'" aria-pressed="false"><b>'+s[0]+'</b><small>'+s[1]+'</small><i>「'+s[2]+'」</i></button>').join('')+'</div><h3>哪件證物揭穿了謊言？</h3><div class="who" id="aE">'+c[3].map((e,i)=>'<button data-i="'+i+'" aria-pressed="false"><b>'+e[0]+'</b><i>'+e[2]+'</i></button>').join('')+'</div><p id="aM" role="status" style="margin-top:16px;font-weight:700;color:#9c2415"></p><div class="row"><button class="go" id="aGo" disabled>提出指控</button><button id="mX">再想想</button></div>',1);
 const g=(id,f)=>$(id).querySelectorAll('button').forEach(x=>x.onclick=()=>{$(id).querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y==x));f(+x.dataset.i);$('aGo').disabled=a<0||b<0});g('aW',i=>a=i);g('aE',i=>b=i);$('mX').onclick=close;
 $('aGo').onclick=()=>{if(a==c[4]&&b==c[5])return win();wrong++;sfx('bad');$('aM').textContent=a==c[4]?'直覺沒錯，但這件證物無法推翻'+c[2][a][0]+'的證詞。':c[2][a][0]+'的說法站得住腳。再對照一次證詞和證物。'}}
function win(){close();const n=L.n,c=CASES[n-1],s=Math.max(1,3-(wrong?1:0)-(deep?1:0)),t=Math.round(play),o=DB.done[n];DB.done[n]={s:Math.max(s,o?o.s:0),t:o?Math.min(o.t,t):t};DB.cur=null;mode='end';store();sfx('win');const f=L.objs.door;focus='door';glide(new THREE.Vector3(f.x,1.6,f.z-1.6),yawTo(0,1),0,600);
 W.openDoor(()=>{glide(new THREE.Vector3(f.x,1.6,f.z-.45),yawTo(0,1),0,900);setTimeout(()=>{locked=true;modal('<div class="star" aria-label="'+s+' 顆星">'+'★'.repeat(s)+'☆'.repeat(3-s)+'</div><h2>'+(n==50?'五十夜，全部偵破':'第 '+n+' 夜，偵破')+'</h2><p>'+c[6]+'</p><p>用時 '+Math.floor(t/60)+' 分 '+t%60+' 秒，指控失誤 '+wrong+' 次。</p><div class="row">'+(n<50?'<button class="go" id="mN">前往第 '+(n+1)+' 夜</button>':'')+'<button id="mS">選擇案件</button><button id="mH">回到首頁</button></div>',0,()=>locked=false);if($('mN'))$('mN').onclick=()=>{close();start(n+1)};$('mS').onclick=()=>{close();home();select()};$('mH').onclick=()=>{close();home()}},950)})}

// ── 關卡流程
function saveCur(){if(mode!='play'||!L)return;DB.cur=Object.assign(L.save(),{play,wrong,deep});store()}
function load(n,sv){stopAll();if(W){if(held){s2.remove(held);held=null}W.dispose()}L=buildLevel(n);if(sv)L.load(sv);W=new World(L,A);
 L.on=(e,x)=>{if(e=='spot'){W.sync(x);aim(x);saveCur()}else if(e=='locked'){const st=L.steps[x.step];sfx('bad');msg(st.type=='key'?x.name+'上了鎖。'+(st.itemIds.some(i=>L.items[i].at=='inv')?'從背包拿起鑰匙來開。':'需要一把鑰匙。'):x.name+'打不開，要先解開機關。')}else if(e=='solved'){sfx('unlock');msg(L.objName(x.obj)+(x.spot?'解開了，裡面有東西。':'解開了。'));saveCur()}else if(e=='msg')msg(x);else if(e=='exit'){sfx('unlock');msg('出口的鎖開了。點門指認犯人。');saveCur()}else if(e=='ready'){const o=L.objs[x.obj];if(o.ready)o.ready();sfx('unlock');saveCur()}else if(e=='reveal')sfx('unlock')};
 focus=null;sel=null;walk=null;camT=null;hintKey='';sub('');if(sv){W.uvUpdate()}}
function stopAll(){try{speechSynthesis.cancel()}catch(e){}Object.keys(loops).forEach(k=>loop(k));clearInterval(morseT)}
function start(n,sv){mode='play';load(n,sv);play=sv?sv.play||0:0;wrong=sv?sv.wrong||0:0;deep=sv?sv.deep||0:0;cam.position.set(0,1.6,L.D/2-1.05);yaw=0;pitch=-.08;$('home').hidden=true;$('hud').hidden=false;$('ttl').textContent='第 '+n+' 夜：'+CASES[n-1][0];$('back').hidden=true;inv();if(!sv)brief(n);else msg('繼續上次的調查。')}
function home(){saveCur();mode='home';stopAll();sub('');$('hud').hidden=true;$('home').hidden=false;const c=DB.cur,nx=next();$('bGo').textContent=c?'繼續第 '+c.n+' 夜':Object.keys(DB.done).length?'前往第 '+nx+' 夜':'開始調查';if(ren){load(c?c.n:nx);L.objs.lamp&&L.objs.lamp.setLamp&&L.objs.lamp.setLamp(true);L.toggle('window.sill')}$('bGo').onclick=()=>{AU();DB.cur?start(DB.cur.n,DB.cur):start(next())}}
const next=()=>{for(let i=1;i<=50;i++)if(!DB.done[i])return i;return 1};

// ── 鏡頭
const yawTo=(x,z)=>Math.atan2(-x,-z);
function glide(p,y,pt,ms){let dy=(y-yaw)%(2*PI);if(dy>PI)dy-=2*PI;if(dy<-PI)dy+=2*PI;camT={t:0,ms:ms||650,p0:cam.position.clone(),p1:p,y0:yaw,dy,q0:pitch,q1:pt}}
function goFocus(id){const f=W.focusOf(id),d=f.t.clone().sub(f.p);focus=id;walk=null;glide(f.p,yawTo(d.x,d.z),Math.atan2(d.y,Math.hypot(d.x,d.z)));$('back').hidden=false}
const aim=s=>{if(focus==s.obj&&['gclock','statues','shelf'].includes(s.obj))goFocus(s.obj)};
function leave(){if(!focus)return;const o=L.objs[focus];focus=null;$('back').hidden=true;let p=cam.position.clone();p.y=1.6;const nx=Math.sin(o.r),nz=Math.cos(o.r);for(let i=0;i<30&&hitBox(p.x,p.z);i++){p.x+=nx*.12;p.z+=nz*.12}if(hitBox(p.x,p.z))p.set(0,1.6,L.D/2-1.05);p.x+=0;glide(p,yaw,-.1,380)}
const hitBox=(x,z)=>Math.abs(x)>L.W/2-.3||Math.abs(z)>L.D/2-.3||W.boxes.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]);

// ── 點擊
const ray=new THREE.Raycaster(),v2=new THREE.Vector2();let hov=null;
function hit(x,y){v2.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(v2,cam);const hs=ray.intersectObjects(W.scene.children,true);for(const h of hs){if(!h.object.isMesh)continue;let o=h.object,vis=true;for(let q=o;q;q=q.parent)if(!q.visible)vis=false;if(!vis)continue;if(h.object.material.opacity===0&&!h.object.userData.part&&!h.object.userData.hit)continue;
  for(let q=o;q;q=q.parent){if(q.userData.item)return {item:q.userData.item,node:q,d:h.distance};if(q.userData.part)return {part:q.userData.part,node:q,d:h.distance};if(q.userData.floor)return {floor:h.point};for(const k in W.groups)if(W.groups[k]==q)return {obj:k,node:q,d:h.distance}}return {}}return {}}
function doHit(h){if(h.item){const it=L.items[h.item],sp=L.spots[it.at];if(h.d>2.4&&focus!=sp.obj){goFocus(sp.obj);return}if(L.take(h.item)){sfx('take');W.refreshItems();inv();aim(sp);if(it.body||it.hid)show(it.id);else msg('拿到了「'+it.name+'」。')}return}
 const id=h.part?h.part.obj:h.obj;
 if(id){if(sel){const s=sel;if(h.d>2.6||['door','switch'].indexOf(id)<0&&focus!=id)goFocus(id);if(L.use(s,id,L.objs[id].st)){if(L.items[s].at!='inv')sel=null;else if(L.items[s].rev){sel=null;inv();setTimeout(()=>show(s),500)}inv()}else{msg('「'+L.items[s].name+'」用在'+L.objName(id)+'上沒有效果。');sel=null;inv()}return}
  if(!h.part){if(focus!=id)goFocus(id);return}
  if(focus!=id&&(h.part.fine||h.d>2.5)){goFocus(id);if(h.part.fine)return}h.part.act();return}
 if(h.floor){if(focus)leave();else walk=h.floor.clone()}}
let dn=null;
cvs.addEventListener('pointerdown',e=>{if(mode!='play')return;AU();cvs.focus();dn={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,m:0};cvs.setPointerCapture(e.pointerId)});
cvs.addEventListener('pointermove',e=>{if(mode!='play')return;if(dn){const dx=e.clientX-dn.lx,dy=e.clientY-dn.ly;dn.lx=e.clientX;dn.ly=e.clientY;dn.m+=Math.abs(dx)+Math.abs(dy);if(dn.m>7&&!camT){yaw+=dx*.0042;pitch=Math.max(-1.4,Math.min(1.3,pitch+dy*.0042));$('tip').hidden=true}}else if(e.pointerType=='mouse')hov=[e.clientX,e.clientY]});
cvs.addEventListener('pointerup',e=>{if(!dn)return;const m=dn.m;dn=null;if(m<=7&&!camT)doHit(hit(e.clientX,e.clientY))});cvs.addEventListener('pointercancel',()=>dn=null);cvs.addEventListener('pointerleave',()=>{hov=null;$('tip').hidden=true});
function tip(){if(!hov||mode!='play'||!$('modal').hidden){$('tip').hidden=true;return}const h=hit(hov[0],hov[1]),t=$('tip');let s='';if(h.item)s='拿取：'+L.items[h.item].name;else if(h.part)s=focus!=h.part.obj&&h.part.fine?L.objName(h.part.obj)+'：靠近':typeof h.part.label=='function'?h.part.label():h.part.label;else if(h.obj)s=L.objName(h.obj);if(sel&&(h.part||h.obj))s='使用「'+L.items[sel].name+'」→ '+L.objName(h.part?h.part.obj:h.obj);cvs.style.cursor=s?'pointer':'grab';t.hidden=!s;if(s){t.textContent=s;t.style.transform='translate('+Math.min(hov[0]+16,innerWidth-t.offsetWidth-8)+'px,'+(hov[1]+18)+'px)'}}

// ── 鍵盤
let keys={};const KM={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'};
addEventListener('keydown',e=>{if(e.key=='Escape'){if(!$('modal').hidden){if(!locked)close()}else if(sel){sel=null;inv()}else leave();return}if(!$('modal').hidden||mode!='play')return;const k=KM[e.code];if(k&&(e.target==cvs||e.target==document.body||e.code.startsWith('Key'))){keys[k]=1;e.preventDefault()}});addEventListener('keyup',e=>{delete keys[KM[e.code]]});addEventListener('blur',()=>keys={});
$('pad').querySelectorAll('button').forEach(b=>{b.onpointerdown=()=>keys[b.dataset.k]=1;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>delete keys[b.dataset.k]});
$('bNote').onclick=notes;$('bHint').onclick=hint;$('bMenu').onclick=menu;$('back').onclick=leave;$('bSel').onclick=select;$('bHow').onclick=how;

// ── 主迴圈
let prev=0,fr=0,stepD=0;const calm=matchMedia('(prefers-reduced-motion:reduce)');
function step(dt){time+=dt;fr++;W.tick(dt,calm.matches?0:time);
 if(mode=='home'){const a=calm.matches?.5:.5+Math.sin(time*.09)*.45;cam.position.set(-1.7+Math.sin(time*.07)*(calm.matches?0:.5),1.65,2.5);cam.rotation.set(-.1,a-.45,0)}
 else{if(mode=='play'&&$('modal').hidden)play+=dt;
  if(camT){camT.t+=dt*1000;const k=Math.min(1,camT.t/camT.ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;cam.position.lerpVectors(camT.p0,camT.p1,e);yaw=camT.y0+camT.dy*e;pitch=camT.q0+(camT.q1-camT.q0)*e;if(k>=1)camT=null}
  else if(mode=='play'){let f=(keys.w?1:0)-(keys.s?1:0),s=(keys.d?1:0)-(keys.a?1:0);if((f||s)&&focus){leave()}else if(f||s||walk){let vx,vz;if(f||s){walk=null;const n=Math.hypot(f,s);vx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)/n;vz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)/n}else{vx=walk.x-cam.position.x;vz=walk.z-cam.position.z;const n=Math.hypot(vx,vz);if(n<.12){walk=null;vx=vz=0}else{vx/=n;vz/=n}}
    const sp=2.6*dt,p=cam.position,ox=p.x,oz=p.z;if(!hitBox(p.x+vx*sp,p.z))p.x+=vx*sp;if(!hitBox(p.x,p.z+vz*sp))p.z+=vz*sp;const mvd=Math.hypot(p.x-ox,p.z-oz);if(walk&&mvd<sp*.2)walk=null;stepD+=mvd;if(stepD>.75){stepD=0;sfx('step')}}}
  cam.rotation.set(pitch,yaw,0)}
 cam.updateMatrixWorld();W.uvLight.position.copy(cam.position);const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);W.uvLight.target.position.copy(cam.position).add(d);
 if(fr%6==0)tip();
 if(GAME.fast)return;
 if(W.dirty>0){ren.shadowMap.needsUpdate=true;W.dirty--}
 if(W.mirror&&fr%3==0&&L.objs.mirror){const o=L.objs.mirror;if(!o.seen||cam.position.distanceTo(new THREE.Vector3(o.x,o.y,o.z))<5){o.seen=1;W.mirror(ren,cam.position)}}
 ren.render(W.scene,cam)}
function loopF(t){requestAnimationFrame(loopF);const dt=Math.min(.05,(t-prev)/1000||.016);prev=t;if(W)step(dt)}
setInterval(()=>{if(mode=='play')saveCur()},8000);
const boot=d=>{if(d&&d.db)Object.assign(DB,d.db);if(!ren)return;home();if(d&&d.playing&&DB.cur)start(DB.cur.n,DB.cur);requestAnimationFrame(loopF)};
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>{saveCur();return {db:DB,playing:mode=='play'}});
if(hot&&hot.ready)hot.ready(boot);else boot((hot&&hot.data)||{});
window.GAME={start,hit,doHit,goFocus,leave,step,close,get L(){return L},get W(){return W},get cam(){return cam},get focus(){return focus},set sel(v){sel=v;inv()},look(y,p){yaw=y;pitch=p},DB};
}
