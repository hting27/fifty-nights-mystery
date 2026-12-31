// 在瀏覽器執行：讀取「畫面上實際呈現」的內容（射線、角度、顏色、畫布文字），與機關接受的值比對
async function visualTest(a,b){const G=GAME,PI=Math.PI,out=[],cnt={},V=THREE.Vector3;
 const adv=ms=>{G.fast=true;for(let i=0;i<ms/50;i++)G.step(.05);G.fast=false;G.W.scene.updateMatrixWorld(true);G.cam.updateMatrixWorld(true)};
 const lab=p=>{const l=p.userData.part.label;return typeof l=='function'?l():l},parts=o=>G.W.parts.filter(p=>p.userData.part.obj==o),find=(o,re)=>parts(o).find(p=>re.test(lab(p)));
 const act=(o,re,t=1)=>{while(t-->0){find(o,re).userData.part.act();adv(500)}};
 const ray=p=>{const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(p.x,p.y),G.cam);return r},deg=z=>((z%(2*PI))+2*PI)%(2*PI);
 const texts=[],P=CanvasRenderingContext2D.prototype,ft=P.fillText,el=P.ellipse;let rings=[];
 P.fillText=function(s,x,y){texts.push([String(s),x,y]);return ft.apply(this,arguments)};P.ellipse=function(x,y){rings.push([this.strokeStyle,x,y]);return el.apply(this,arguments)};
 try{for(let n=a;n<=b;n++){texts.length=0;G.start(n);G.close();const L=G.L,W=G.W,no=(k,s)=>out.push('第 '+n+' 關 '+k+'：'+s),ok=k=>cnt[k]=(cnt[k]||0)+1,meshes=(o,f)=>{const r=[];W.groups[o].traverse(m=>{if(m.isMesh&&f(m))r.push(m)});return r};adv(100);
  if(L.scene.uv){if(!texts.some(x=>x[0]==L.scene.uv))no('紫外線牆','沒有畫出 '+L.scene.uv);ok('uv')}
  // 木箱轉輪：從鏡頭看指標高度處的數字
  if(L.stepOf('chest')){G.goFocus('chest');adv(1000);const cy=meshes('chest',m=>Array.isArray(m.material)&&m.geometry.type=='CylinderGeometry'),pt=meshes('chest',m=>m.geometry.type=='CylinderGeometry'&&m.geometry.parameters.radialSegments==3);
   const py=pt[0].getWorldPosition(new V()).project(G.cam).y,read=()=>cy.map(c=>{const p=c.getWorldPosition(new V()).project(G.cam);p.y=py;const h=ray(p).intersectObject(c)[0];return h?Math.floor(h.uv.x*10):'?'}).join('');
   for(let d=0;d<10;d++){const w=''+d+d+d+d;if(read()!=w)no('木箱轉輪','內部 '+w+' 畫面 '+read());for(let i=1;i<5;i++)act('chest',new RegExp('轉輪 '+i+'（.*加一'))}
   const A=L.stepOf('chest').ans;for(let i=0;i<4;i++){const up=+A[i]<6;act('chest',new RegExp('轉輪 '+(i+1)+'（.*'+(up?'加一':'減一')),up?+A[i]:10-A[i])}if(read()!=A)no('木箱轉輪','答案 '+A+' 畫面 '+read());act('chest',/扣鎖/);if(L.stepOf('chest'))no('木箱轉輪','照畫面撥對仍打不開');ok('chest')}
  // 落地鐘：兩根指針、讀數、答案
  if(L.stepOf('gclock')){const s=L.stepOf('gclock'),hands=meshes('gclock',m=>m.geometry.type=='BoxGeometry'&&m.geometry.parameters.depth==.006),hh=hands.find(m=>m.geometry.parameters.width==.02).parent,mh=hands.find(m=>m.geometry.parameters.width==.013).parent;
   const read=()=>{const m=Math.round(deg(-mh.rotation.z)/PI*30)%60,h=Math.round((deg(-hh.rotation.z)/PI*6-m/60)*100)/100;return ((h%12+12)%12)+':'+m};
   let t=0;for(const [re,d,k] of[[/分針往前/,5,14],[/時針往前/,60,3],[/分針往回/,-5,30],[/時針往回/,-60,2]])for(let i=0;i<k;i++){texts.length=0;act('gclock',re);t=(t+d+720)%720;const w=Math.floor(t/60)+':'+t%60,rd=(Math.floor(t/60)||12)+':'+String(t%60).padStart(2,'0');if(read()!=w)no('落地鐘','應為 '+w+' 指針 '+read());if(!texts.some(x=>x[0]==rd))no('落地鐘','讀數不是 '+rd)}
   const g=s.ans[0]*60+s.ans[1];while(t!=g){act('gclock',/分針往前/);t=(t+5)%720}act('gclock',/拉桿/);if(L.stepOf('gclock'))no('落地鐘','只撥分針到 '+read()+' 仍打不開');ok('gclock')}
  // 壁鐘
  if(L.scene.clock){const [h,m]=L.scene.clock,q=meshes('wclock',x=>x.geometry.type=='BoxGeometry'&&x.geometry.parameters.depth==.004),H=q.find(x=>x.geometry.parameters.width==.016).parent.rotation.z,M=q.find(x=>x.geometry.parameters.width==.01).parent.rotation.z;const rm=Math.round(deg(-M)/PI*30)%60,rh=Math.round((deg(-H)/PI*6-rm/60)*100)/100;if(rh!=h||rm!=m)no('壁鐘',rh+':'+rm+' 應為 '+h+':'+m);ok('wclock')}
  // 書架：各色書本數量，而且每本都看得到
  if(L.scene.books){G.goFocus('shelf');adv(1000);const c={};parts('shelf').forEach(p=>{const m=/^(.)色的書/.exec(lab(p));if(!m)return;const b=p.children[0],hex='#'+b.material.color.clone().convertLinearToSRGB().getHexString(),w=BOOKC.find(x=>x[0]==m[1]);if(!w||[1,3,5].some(i=>Math.abs(parseInt(hex.substr(i,2),16)-parseInt(w[1].substr(i,2),16))>2))no('書架','顏色不符 '+m[1]+hex);
    const bx=new THREE.Box3().setFromObject(p);let see=0;for(let i=0;i<60&&!see;i++){const q=new V(bx.min.x+Math.random()*(bx.max.x-bx.min.x),bx.min.y+Math.random()*(bx.max.y-bx.min.y),bx.min.z+Math.random()*(bx.max.z-bx.min.z)).project(G.cam);if(Math.abs(q.x)<.98&&Math.abs(q.y)<.98&&G.hit((q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight).node==p)see=1}if(!see)no('書架','看不到一本'+m[1]+'書');c[m[1]]=(c[m[1]]||0)+1});
   BOOKC.forEach((x,i)=>{if((c[x[0]]||0)!=L.scene.books[i])no('書架',x[0]+' '+c[x[0]]+' 本，應為 '+L.scene.books[i])});ok('books')}
  if(L.scene.cal){const c=L.scene.cal;let red=0;for(let m=1;m<=12;m++){const ti=[...texts].reverse().find(x=>/ 月$/.test(x[0]));rings.filter(r=>r[0]=='#c0272d').forEach(r=>{const d=texts.find(x=>/^\d+$/.test(x[0])&&Math.abs(x[1]-r[1])<2&&Math.abs(x[2]-r[2])<3);red++;if(ti[0]!=c.m+' 月'||!d||+d[0]!=c.d)no('月曆','紅圈在 '+ti[0]+(d&&d[0]))});texts.length=0;rings=[];act('calendar',/下個月/)}if(red!=1)no('月曆','紅圈數 '+red);ok('calendar')}rings=[];
  // 收音機與電話字幕
  if(L.scene.radio){const s=L.scene.radio;act('radio',/開啟/);let f=98;while(f!=s.f){texts.length=0;act('radio',s.f>f?/調高 0.5/:/調低 0.5/);f+=s.f>f?.5:-.5;if(!texts.some(x=>x[0]==f.toFixed(1)))no('收音機','頻率顯示不是 '+f)}const t=document.getElementById('sub').textContent,MO=['－－－－－','·－－－－','··－－－','···－－','····－','·····','－····','－－···','－－－··','－－－－·'],r=s.morse?t.replace('嘀嗒聲：','').split('　／　').map(x=>MO.indexOf(x)).join(''):(t.match(/\d/g)||[]).join('');if(r!=s.d)no('收音機',r+' 應為 '+s.d);ok(s.morse?'morse':'radio')}
  if(L.scene.phone){act('phone',/拿起/);for(const c of L.scene.phone.t)act('phone',new RegExp('^按下 '+c+'$'));act('phone',/OK/);await new Promise(r=>setTimeout(r,1000));const r=(document.getElementById('sub').textContent.match(/\d/g)||[]).join('');if(r!=L.scene.phone.d)no('電話',r+' 應為 '+L.scene.phone.d);ok('phone')}
  // 密碼鍵盤：按鍵上的字與螢幕顯示
  for(const [t,o] of[['safe','safe'],['computer','computer'],['doorpad','door']]){const s=L.steps.find(x=>x.type==t);if(!s||s.solved)continue;texts.length=0;for(const c of s.ans)act(o,new RegExp('^按下 '+c+'$'));if(!texts.some(x=>x[0].replace(/\s/g,'').includes(s.ans)))no(t,'螢幕沒有顯示 '+s.ans+'：'+texts.slice(-3).map(x=>x[0]));act(o,/OK/);if(!s.solved)no(t,'輸入正確密碼仍未開');ok(t)}
  // 壓力表指針
  if(L.stepOf('valves')){const nd=meshes('valves',m=>m.geometry.type=='BoxGeometry'&&m.geometry.parameters.width==.007).map(m=>m.parent);for(let k=0;k<7;k++){nd.forEach((q,i)=>{const r=Math.round((2.1-q.rotation.z)/.84);if(r!=k%6)no('壓力表','甲乙丙'[i]+' '+r+' 應為 '+k%6)});'甲乙丙'.split('').forEach(c=>act('valves',new RegExp('^'+c)))}ok('valves')}
  // 雕像：頭部實際朝向對照房間方位（北牆 -z、東牆 +x）
  if(L.stepOf('statues')){const D={北:[0,-1],東:[1,0],南:[0,1],西:[-1,0]};BEASTS.forEach((b,i)=>{for(let k=0;k<4;k++){const p=find('statues',new RegExp('^'+b)),d=lab(p).match(/朝(.)/)[1],v=new V(0,0,1).applyQuaternion(p.getWorldQuaternion(new THREE.Quaternion()));if(Math.abs(v.x-D[d][0])+Math.abs(v.z-D[d][1])>.02)no('雕像',b+d+' 實際 '+v.x.toFixed(1)+','+v.z.toFixed(1));if(L.stepOf('statues'))act('statues',new RegExp('^'+b))}});const s=L.stepOf('statues');ok('statues')}
  // 由左到右 / 由上到下的排列
  const order=(o,re,ax,sg)=>{const q=parts(o).filter(p=>re.test(lab(p))).map(p=>{const v=p.getWorldPosition(new V());return W.groups[o].worldToLocal(v)[ax]*sg});return q.length&&q.every((x,i)=>!i||x>q[i-1])};
  for(const [o,re,ax,sg] of[['candles',/支蠟燭/,'x',1],['symbols',/^第 . 格/,'x',1],['wires',/孔：/,'y',-1],['valves',/閥（/,'x',1]])if(L.objs[o]&&L.lockOf(o)){if(!order(o,re,ax,sg))no(o,'排列方向錯誤');ok(o+'順序')}
  // 拼圖木片：初始位置與貼圖編號
  if(L.lockOf('slide')){for(let t=0;t<8;t++){const p=find('slide',new RegExp('^木片 '+(t+1)+'：')),k=L.slide.indexOf(t),x=Math.round((p.position.x-.4)/.225)+1,y=1-Math.round(p.position.y/.225),of=p.children[0].material[4].map.offset;if(y*3+x!=k)no('拼圖','木片 '+(t+1)+' 位置');if(Math.round(of.x*3)!=t%3||Math.round(of.y*3)!=2-(t/3|0))no('拼圖','木片 '+(t+1)+' 圖樣')}ok('slide')}
  // 天平砝碼刻字、配電箱與燙金書顏色
  if(L.lockOf('shelf')){L.lockOf('shelf').ans.forEach(i=>{const p=find('shelf',new RegExp('燙金的'+SPEC[i][0])),hex='#'+p.children[0].material.color.clone().convertLinearToSRGB().getHexString();if([1,3,5].some(j=>Math.abs(parseInt(hex.substr(j,2),16)-parseInt(SPEC[i][1].substr(j,2),16))>2))no('燙金書',SPEC[i][0]+hex)});ok('shelf')}
 }}finally{P.fillText=ft;P.ellipse=el}
 return {問題:[...new Set(out)],已檢查:cnt}}
