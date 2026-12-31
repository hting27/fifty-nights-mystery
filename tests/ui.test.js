// 在瀏覽器執行：以真實零件操作破完每一關，並檢查每個零件和道具是否看得到、點得到
async function uiTest(a,b){const out=[],G=GAME,adv=ms=>{G.fast=true;for(let i=0;i<ms/50;i++)G.step(.05);G.fast=false;G.W.scene.updateMatrixWorld(true)},wait=ms=>new Promise(r=>setTimeout(r,ms));
 const reach=(node,test)=>{const bx=new THREE.Box3().setFromObject(node);for(let i=0;i<150;i++){const q=i?[Math.random(),Math.random(),Math.random()]:[.5,.5,.5];const p=new THREE.Vector3(bx.min.x+(bx.max.x-bx.min.x)*q[0],bx.min.y+(bx.max.y-bx.min.y)*q[1],bx.min.z+(bx.max.z-bx.min.z)*q[2]).project(G.cam);if(Math.abs(p.x)>.98||p.y>.86||p.y<-.72||p.z>1)continue;if(test(G.hit((p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight)))return true}return false};
 for(let n=a;n<=b;n++){G.start(n);G.close();const L=G.L,W=G.W,er=[];adv(100);
  const parts=o=>W.parts.filter(p=>p.userData.part.obj==o),lab=p=>{const l=p.userData.part.label;return typeof l=='function'?l():l};
  const act=(o,re,times=1)=>{for(let t=0;t<times;t++){const p=parts(o).find(p=>re.test(lab(p)));if(!p){er.push('no part '+o+' '+re);return}p.userData.part.act();adv(80)}};
  for(const o in L.objs){if(!W.groups[o]){er.push('nogroup '+o);continue}if(!parts(o).length&&!['sidetable'].includes(o))er.push('noparts '+o);G.goFocus(o);adv(900);
   for(const p of parts(o)){if(!p.visible||/衣服|水龍頭/.test(lab(p)))continue;if(o=='fuse'&&!/蓋/.test(lab(p)))continue;if(!reach(p,h=>h.node==p))er.push('unreach '+o+':'+lab(p))}}
  let guard=0;
  const loot=()=>{for(const k in L.spots){const s=L.spots[k];if(!s.open&&(s.step==null||L.steps[s.step].solved)&&W.spots[k])L.toggle(k)}adv(900);for(const it of Object.values(L.items)){const s=L.spots[it.at];if(!s||!s.open)continue;if(!W.spots[s.id]){er.push('nospot '+s.id);continue}const up={'desk.d1':'desk.d0','desk.d3':'desk.d2'}[s.id];if(up&&L.spots[up].open)L.toggle(up);G.goFocus(s.obj);adv(900);const m=W.itemMesh[it.id];if(!reach(m,h=>h.item==it.id)){const z=new THREE.Vector3();m.getWorldPosition(z);const q=z.project(G.cam),hh=G.hit((q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight);er.push('item '+it.name+'@'+s.id+' '+[q.x.toFixed(2),q.y.toFixed(2),m.visible,Object.keys(hh)[0],hh.obj||(hh.part&&hh.part.obj),G.focus])};L.take(it.id);W.refreshItems()}};
  while(!L.exit&&guard++<12){loot();const st=L.steps.find(s=>!s.solved);if(!st){if(L.items.exit)L.use('exit','door',{});break}
   const ids=st.itemIds;ids.forEach(k=>{const it=L.items[k];if(it.hid=='micro')L.combine(ids[1],k);else if(it.hid){const o={mirror:'mirror',heat:'lamp',wash:'sink'}[it.hid];if(it.hid!='mirror'&&!L.objs[o].st.on)act(o,/開/);L.use(k,o,L.objs[o].st)}if(it.half&&it.at=='inv')L.combine(k,it.pair);if(it.tool=='battery')L.combine(k,ids[0]);if(['key','driver'].includes(it.tool)||(st.need&&it.tool==st.need))L.use(k,st.obj,{})});
   const digits=(o,d)=>{for(const c of d)act(o,new RegExp('^按下 '+c+'$'));act(o,/OK/)};const a=st.ans;
   if(st.scene=='radio'){act('radio',/開啟/);let f=98,t=L.scene.radio.f,g=0;while(f!=t&&g++<60){const u=t>f;act('radio',u?/調高 0.5/:/調低 0.5/);f+=u?.5:-.5}if(!L.heard.radio)er.push('radio')}
   if(st.scene=='phone'){act('phone',/拿起/);digits('phone',L.scene.phone.t);if(!L.heard.phone)er.push('phone')}
   if(!st.solved)switch(st.type){case'safe':case'computer':digits(st.obj,a);break;case'doorpad':digits('door',a);break;
    case'chest':[...a].forEach((c,i)=>act('chest',new RegExp('轉輪 '+(i+1)+'（.*加一'),+c));act('chest',/扣鎖/);break;
    case'shelf':a.forEach(i=>act('shelf',new RegExp('燙金的'+SPEC[i][0])));break;case'gclock':act('gclock',/時針往前/,a[0]);act('gclock',/分針往前/,a[1]/5);act('gclock',/拉桿/);break;
    case'piano':a.forEach(i=>act('piano',new RegExp('^'+['','Do','Re','Mi','Fa','Sol','La','Si'][i]+'$')));break;
    case'fuse':act('fuse',/蓋子/);a.forEach((x,i)=>x&&act('fuse',new RegExp('^'+ROOMS[i])));G.goFocus('fuse');adv(900);parts('fuse').forEach(p=>{if(!reach(p,h=>h.node==p))er.push('unreach fuse:'+lab(p))});act('fuse',/總閘/);break;
    case'statues':a.forEach((x,i)=>act('statues',new RegExp('^'+BEASTS[i]),(x+2)%4||4));break;case'candles':a.forEach((x,i)=>x&&act('candles',new RegExp('第 '+(i+1)+' 支')));break;
    case'valves':a.forEach((x,i)=>act('valves',new RegExp('^'+'甲乙丙'[i]),x));act('valves',/拉桿/);break;
    case'scale':for(const w of[1,2,4,8,16])if(a&w)act('scale',new RegExp('砝碼 '+w+'：'));await wait(650);break;
    case'symbols':a.forEach((x,i)=>act('symbols',new RegExp('第 '+(i+1)+' 格'),x));act('symbols',/扣鎖/);break;
    case'slide':{const g=L.slide.slice();for(const m of L.slideSol){const e=g.indexOf(8);act('slide',new RegExp('木片 '+(g[m]+1)));g[e]=g[m];g[m]=8}break}
    case'lights':L.lightsSol.forEach(i=>act('lights',new RegExp('燈格 '+(i+1)+'：')));break;
    case'wires':a.forEach((p,w)=>{act('wires',new RegExp('^'+['紅線','黃線','綠線','藍線'][w]));act('wires',new RegExp('^'+'ABCD'[p]+'孔'))});break}
   if(!st.solved){er.push('UNSOLVED '+st.type);break}adv(900)}
  loot();if(L.objs.wardrobe){G.goFocus('wardrobe');adv(900);if(!parts('wardrobe').some(p=>/衣服/.test(lab(p))&&reach(p,h=>h.node==p)))er.push('衣服')}if(!L.exit)er.push('NO EXIT');if(L.evFound()<3)er.push('EV');if(er.length)out.push(n+': '+[...new Set(er)].join(' | '))}
 return out}
