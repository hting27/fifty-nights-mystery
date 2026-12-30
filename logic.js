// 純邏輯：不碰畫面，可單獨測試。buildLevel(n) 產生一關的全部物件、道具、機關與佈局。
var SHAPES=['月','星','日','鳥','魚','花'];
var BOOKC=[['紅','#a5282c'],['藍','#2b56a0'],['綠','#2f7a48'],['黃','#d9ab2b']];
var SPEC=[['紅','#c0272d'],['橙','#dd7420'],['黃','#e2b92f'],['綠','#2f8f50'],['藍','#2c63b8'],['紫','#7a3f9d']];
var DIRS=['北','東','南','西'],BEASTS=['獅','鷹','鹿'],ROOMS=['大廳','書房','廚房','臥室','地窖','閣樓'];
var DOW=['日','一','二','三','四','五','六'];

// 家具表 w寬 d深 h高 m擺放(floor 靠牆/wall 掛牆/top 桌上/mid 中央) f=[視線高度, 近看距離] s=可藏物位置 t=桌面位置[x,寬]
var TYPES={
desk:{n:'書桌',w:1.8,d:.75,h:.78,m:'floor',f:[.55,1.3,1],s:{d0:'左上抽屜',d1:'左下抽屜',d2:'右上抽屜',d3:'右下抽屜'},t:[[-.45,.85],[.45,.85]]},
cabinet:{n:'矮櫃',w:1.3,d:.5,h:.9,m:'floor',f:[.5,1.35,.65],s:{L:'矮櫃左門',R:'矮櫃右門'},t:[[-.32,.6],[.32,.6]]},
sidetable:{n:'邊桌',w:1.7,d:.6,h:.75,m:'floor',f:[.7,1.1,.6],s:{},t:[[-.42,.82],[.42,.82]]},
wardrobe:{n:'衣櫃',w:1.3,d:.62,h:2.2,m:'floor',f:[1.1,1.75,.2],s:{L:'衣櫃左門',R:'衣櫃右門'}},
shelf:{n:'書架',w:1.6,d:.36,h:2.25,m:'floor',f:[1.08,2,.15],s:{box:'書架暗格'}},
safe:{n:'保險箱',w:.75,d:.6,h:.95,m:'floor',f:[.55,.95,.25],s:{in:'保險箱'}},
chest:{n:'木箱',w:1,d:.6,h:.62,m:'floor',f:[.36,.75,.75],s:{in:'木箱'}},
gclock:{n:'落地鐘',w:.7,d:.42,h:2.3,m:'floor',f:[1.45,1.15,0],s:{in:'鐘擺箱'}},
piano:{n:'鋼琴',w:1.55,d:.65,h:1.25,m:'floor',f:[.95,.65],s:{in:'琴蓋夾層'}},
statues:{n:'雕像',w:2.1,d:.55,h:1.75,m:'floor',f:[1.2,1.5],s:{in:'中央基座'}},
sink:{n:'洗手檯',w:.9,d:.55,h:1.2,m:'floor',f:[.8,1,.5],s:{under:'水槽下方櫃'}},
fridge:{n:'冰箱',w:.85,d:.7,h:1.95,m:'floor',f:[1.1,1.4],s:{up:'冷凍庫',dn:'冷藏室'}},
stove:{n:'爐台',w:.9,d:.65,h:.95,m:'floor',f:[.6,1.15,.5],s:{oven:'烤箱'}},
sofa:{n:'沙發',w:1.8,d:.85,h:.85,m:'floor',f:[.5,1.3,.8],s:{c0:'左邊坐墊下',c1:'右邊坐墊下'}},
bed:{n:'床',w:2.05,d:1.15,h:.8,m:'floor',f:[.55,.8,.8],s:{pillow:'枕頭下'}},
plant:{n:'盆栽',w:.55,d:.55,h:1.4,m:'floor',f:[.4,1.3,.8],s:{under:'盆栽下'}},
bin:{n:'垃圾桶',w:.45,d:.45,h:.5,m:'floor',f:[.2,1.1,1],s:{in:'垃圾桶'}},
fan:{n:'電風扇',w:.5,d:.5,h:1.4,m:'floor',f:[1.1,1.2],s:{}},
scope:{n:'望遠鏡',w:.8,d:.8,h:1.5,m:'floor',f:[1.2,1.2],s:{}},
spot:{n:'聚光燈',w:.6,d:.6,h:1.9,m:'floor',f:[1.5,1.2],s:{}},
barrel:{n:'木桶',w:.65,d:.65,h:.95,m:'floor',f:[.7,.9,.85],s:{in:'木桶'}},
rug:{n:'地毯',w:2.2,d:1.5,h:.02,m:'mid',f:[.1,1],s:{under:'地毯下'}},
table:{n:'圓桌',w:1.1,d:1.1,h:.75,m:'mid',f:[.8,1],s:{},t:[]},
vase:{n:'花瓶',w:.3,d:.3,h:.5,m:'top',f:[.2,.8],s:{in:'花瓶裡'}},
hat:{n:'禮帽',w:.35,d:.35,h:.25,m:'top',f:[.1,.7,.4],s:{under:'禮帽下'}},
globe:{n:'地球儀',w:.4,d:.4,h:.5,m:'top',f:[.25,.8],s:{}},
lamp:{n:'檯燈',w:.35,d:.35,h:.5,m:'top',f:[.25,.8],s:{}},
teapot:{n:'茶壺',w:.35,d:.3,h:.25,m:'top',f:[.12,.7],s:{in:'茶壺裡'}},
radio:{n:'收音機',w:.5,d:.25,h:.35,m:'top',f:[.18,.6],s:{}},
phone:{n:'電話',w:.4,d:.35,h:.25,m:'top',f:[.1,.3,.36],s:{}},
computer:{n:'電腦',w:.8,d:.5,h:.55,m:'top',big:1,f:[.2,.5,.32],s:{tray:'主機托盤'}},
candles:{n:'燭台',w:.6,d:.25,h:.5,m:'top',big:1,f:[.2,.75,.4],s:{in:'燭台抽屜'}},
scale:{n:'天平',w:.75,d:.35,h:.55,m:'top',big:1,f:[.25,.85,.35],s:{in:'天平底座'}},
symbols:{n:'圖騰盒',w:.5,d:.32,h:.26,m:'top',f:[.12,.55,.35],s:{in:'圖騰盒'}},
painting:{n:'油畫',w:.95,h:.75,m:'wall',f:[0,1.1],s:{behind:'油畫後方'}},
wclock:{n:'壁鐘',w:.5,h:.5,m:'wall',f:[0,.7],s:{}},
calendar:{n:'月曆',w:.5,h:.65,m:'wall',f:[0,.65],s:{}},
mirror:{n:'鏡子',w:.6,h:.85,m:'wall',f:[0,.9],s:{}},
uvwall:{n:'空白的牆面',w:1.1,h:.6,m:'wall',f:[0,1.1],s:{}},
fuse:{n:'配電箱',w:.65,h:.75,m:'wall',f:[0,.7],s:{in:'配電箱底層'}},
valves:{n:'管線閥門',w:1.15,h:.75,m:'wall',f:[0,.9],s:{in:'管線檢修口'}},
slide:{n:'拼圖畫框',w:.8,h:.85,m:'wall',f:[0,.8],s:{in:'畫框暗格'}},
lights:{n:'燈格機關',w:.7,h:.8,m:'wall',f:[0,.75],s:{in:'燈格暗格'}},
wires:{n:'接線板',w:.95,h:.75,m:'wall',f:[0,.8],s:{in:'接線板夾層'}},
vent:{n:'通風口',w:.65,h:.5,m:'wall',f:[0,.8],s:{in:'通風管'}},
window:{n:'窗戶',w:1.9,h:1.5,m:'wall',f:[0,1.4],s:{sill:'窗台'}},
door:{n:'出口',w:1.2,h:2.2,m:'wall',f:[1.2,1.3],s:{}},
switch:{n:'電燈開關',w:.2,h:.25,m:'wall',f:[0,.8],s:{}}
};
var DECOR={
study:['desk','cabinet','sofa','shelf','globe','lamp','hat'],kitchen:['fridge','stove','cabinet','sink','teapot','barrel'],
hotel:['bed','desk','wardrobe','lamp','vase','fan'],train:['sofa','cabinet','desk','teapot','hat','lamp'],
museum:['cabinet','sofa','vase','globe','desk'],clinic:['bed','desk','cabinet','sink','fan','lamp'],
theatre:['wardrobe','sofa','spot','desk','hat','vase'],lab:['desk','cabinet','sink','stove','globe','fan'],
ship:['bed','barrel','scope','desk','globe','lamp'],tower:['barrel','scope','desk','cabinet','lamp','globe']};
var KEYN=['黃銅鑰匙','銀色鑰匙','鐵鑰匙'];

function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function buildLevel(n){
 var c=CASES[n-1],R=rng(n*7919+13),hard=n>15,ch=Math.floor((n-1)/5),theme=CHAPTERS[ch][2];
 var ri=function(a,b){return a+Math.floor(R()*(b-a+1))},pick=function(a){return a[ri(0,a.length-1)]};
 var shuf=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=ri(0,i),t=a[i];a[i]=a[j];a[j]=t}return a};
 var L={n:n,ch:ch,theme:theme,hard:hard,objs:{},spots:{},items:{},steps:[],scene:{},heard:{},exit:false,lightsOn:true,uvOn:false,log:[],on:function(){}};
 function obj(t){if(!L.objs[t]){L.objs[t]={id:t,type:t};var S=TYPES[t].s;for(var k in S)L.spots[t+'.'+k]={id:t+'.'+k,obj:t,name:S[k],open:false,step:null}}return L.objs[t]}
 var ic=0;function item(o){o.id=o.id||'i'+(ic++);L.items[o.id]=o;o.at=null;return o}
 function doc(name,body,x){return item(Object.assign({kind:'note',name:name,body:body},x||{}))}
 function p(s){return '<p>'+s+'</p>'}
 function big(s){return '<p class="big">'+s+'</p>'}

 // 排列推理：產生唯一解的敘述
 function perms(a){if(a.length<2)return [a];var o=[];a.forEach(function(x,i){perms(a.slice(0,i).concat(a.slice(i+1))).forEach(function(q){o.push([x].concat(q))})});return o}
 function orderClue(names,ord,pos){
  var N=ord.length,pool=[];
  for(var i=0;i<N;i++)for(var j=0;j<N;j++){if(i==j)continue;(function(a,b,i,j){
   if(i<j)pool.push([a+'在'+b+'之前',function(q){return q.indexOf(a)<q.indexOf(b)}]);
   if(j==i+1)pool.push([b+'緊接在'+a+'之後',function(q){return q.indexOf(b)==q.indexOf(a)+1}]);
   if(i<j&&j>i+1)pool.push([a+'與'+b+'不相鄰',function(q){return Math.abs(q.indexOf(a)-q.indexOf(b))>1}]);
   pool.push([a+'不在'+pos[j],function(q){return q.indexOf(a)!=j}]);
  })(ord[i],ord[j],i,j)}
  pool=shuf(pool);var all=perms(names.slice()),use=[];
  for(var k=0;k<pool.length&&all.length>1;k++){var m=all.filter(pool[k][1]);if(m.length<all.length){all=m;use.push(pool[k])}}
  for(k=use.length-1;k>=0;k--){var rest=use.filter(function(_,z){return z!=k});if(perms(names.slice()).filter(function(q){return rest.every(function(r){return r[1](q)})}).length==1)use=rest}
  L.uniq=(L.uniq||[]).concat(all.length==1);
  return use.map(function(u){return u[0]+'。'});
 }
 function chain(names,bits,on,off){ // 狀態連鎖推理
  var o=shuf(names.map(function(_,i){return i})),s=[];
  for(var i=1;i<o.length;i++)s.push(names[o[i]]+'與'+names[o[i-1]]+(bits[o[i]]==bits[o[i-1]]?'相同':'相反')+'。');
  s=shuf(s);s.push(names[o[0]]+'是'+(bits[o[0]]?on:off)+'的。');return s;
 }
 var ul=function(a){return '<ul>'+a.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'};

 // ── 四位數密碼的線索
 var D4={
 books:function(){obj('shelf');var k=BOOKC.map(function(){return ri(2,7)});L.scene.books=k;var o=shuf([0,1,2,3]);
  return {d:o.map(function(i){return k[i]}).join(''),items:[doc('藏書筆記',p('密碼就在書架上，數一數就知道。')+big(o.map(function(i){return '<b style="color:'+BOOKC[i][1]+'">'+BOOKC[i][0]+'</b>'}).join(' → '))+p('棕色與灰色的書不用算。'))],how:'數書架上各色書本的數量，依筆記的顏色順序排列。'}},
 clock:function(){obj('wclock');var h=ri(1,11),m=ri(1,11)*5,pm=R()<.6;L.scene.clock=[h,m];
  return {d:String(pm?h+12:h).padStart(2,'0')+String(m).padStart(2,'0'),items:[doc('修鐘單',p('壁鐘在案發當下就停了，那一刻就是密碼。')+p('當時正值<b>'+(pm?'午後':'清晨到上午')+'</b>，請用二十四小時制，寫成四位數。'))],how:'看壁鐘停在幾點，換算成二十四小時制。'}},
 uv:function(){obj('uvwall');var d=String(ri(1000,9999));L.scene.uv=d;var u=item({kind:'uv',name:'紫外線手電筒',desc:'按下開關沒有反應，電池槽是空的。',tool:'uv'}),b=item({kind:'battery',name:'電池',desc:'一顆還有電的電池。',tool:'battery'});
  return {d:d,items:[u,b,doc('便條',p('有些字，要等到<b>燈熄滅</b>以後才看得見。')+p('去找那面空白的牆。'))],how:'把電池裝進紫外線手電筒並打開，再用門邊開關關掉電燈，照看空白的牆面。'}},
 torn:function(){var d=String(ri(1000,9999));var a=item({kind:'note',name:'撕破的紙（左）',body:big(d.slice(0,2)+' ▒▒'),torn:'r',half:1}),b=item({kind:'note',name:'撕破的紙（右）',body:big('▒▒ '+d.slice(2)),torn:'l',half:1});a.pair=b.id;b.pair=a.id;
  return {d:d,items:[a,b],how:'把兩張撕破的紙拼起來。'}},
 calendar:function(){obj('calendar');var m=ri(1,12),x=ri(1,28),x2=x>14?x-ri(3,9):x+ri(3,9),m2=(m+ri(3,8))%12+1;L.scene.cal={m:m,d:x,d2:x2,m2:m2};
  var se=[3,4,5].indexOf(m)>=0?'春天（三到五月）':[6,7,8].indexOf(m)>=0?'夏天（六到八月）':[9,10,11].indexOf(m)>=0?'秋天（九到十一月）':'冬天（十二到二月）';
  return {d:String(m).padStart(2,'0')+String(x).padStart(2,'0'),items:[doc('泛黃的信',p('「我們在<b>'+se+'</b>相遇。那天我用<b style="color:#c0272d">紅筆</b>圈了起來，怕自己忘記。」')+p('藍色的圈是別的約會。密碼是月份加日期，各兩位數。'))],how:'翻牆上的月曆，在對應的季節找到紅圈的日期。'}},
 receipt:function(){var q,pz,t;do{q=[ri(2,6),ri(2,5),ri(1,4)];pz=[ri(8,40)*10,ri(10,60)*10,ri(20,90)*5];t=q[0]*pz[0]+q[1]*pz[1]+q[2]*pz[2]}while(t<1000||t>9999);var N=shuf(['紅酒','乳酪','蠟燭','鮮花','墨水','燻鮭魚']);
  return {d:String(t),items:[doc('沾濕的收據','<table>'+q.map(function(a,i){return '<tr><td>'+N[i]+'</td><td>'+pz[i]+' 元</td><td>× '+a+'</td></tr>'}).join('')+'<tr><td>合計</td><td colspan=2>▒▒▒▒ 元</td></tr></table>'+p('背面寫著：「總金額就是密碼。」'))],how:'算出收據的總金額。'}},
 mirror:function(){obj('mirror');var d=String(ri(1000,9999));return {d:d,items:[doc('反寫的信',big(d)+p('照見自己的人，才照得見真相。'),{hid:'mirror',hint:'字是反的，拿去照鏡子或許就能讀懂。'})],how:'把反寫的信拿到鏡子前使用。'}},
 heat:function(){obj('lamp');var d=String(ri(1000,9999));return {d:d,items:[doc('空白信紙',big(d)+p('檸檬汁寫成的字跡，受熱後浮現。'),{hid:'heat',hint:'一片空白，但聞起來有淡淡的檸檬味。也許需要一點熱度，例如點亮的檯燈。'})],how:'打開檯燈，把空白信紙拿到檯燈上加熱。'}},
 equation:function(){var a=ri(1,9),b=ri(1,9),e=ri(1,9),f=ri(0,9);return {d:''+a+b+e+f,items:[doc('黑板抄本',big('△ + △ = '+2*a+'<br>△ + ○ = '+(a+b)+'<br>○ × □ = '+b*e+'<br>□ + ◇ = '+(e+f))+p('密碼：<b>△ ○ □ ◇</b>'))],how:'由上往下逐一解出每個圖形代表的數字。'}},
 radio:function(){obj('radio');var d=String(ri(1000,9999)),f=88+ri(2,38)/2;L.scene.radio={f:f,d:d};return {d:d,scene:'radio',items:[doc('節目表',p('夜間頻道')+big(f.toFixed(1)+' MHz')+p('整晚重複播放同一組數字。'))],how:'打開收音機，調到 '+f.toFixed(1)+' MHz。'}},
 phone:function(){obj('phone');var d=String(ri(1000,9999)),t=String(ri(1000,9999));L.scene.phone={t:t,d:d};return {d:d,scene:'phone',items:[doc('名片',p('需要時請撥分機')+big(t)+p('電話錄音會告訴你該知道的事。'))],how:'拿起電話話筒，撥 '+t+'。'}},
 morse:function(){obj('radio');var d=String(ri(1000,9999)),f=88+ri(2,38)/2;L.scene.radio={f:f,d:d,morse:1};var T=['－－－－－','·－－－－','··－－－','···－－','····－','·····','－····','－－···','－－－··','－－－－·'];
  return {d:d,scene:'radio',items:[doc('摩斯電碼表','<table>'+[1,2,3,4,5].map(function(i){var j=(i+5)%10;return '<tr><td>'+i+'</td><td>'+T[i]+'</td><td>'+j+'</td><td>'+T[j]+'</td></tr>'}).join('')+'</table>'),doc('頻率紀錄',p('可疑的滴答聲，來自')+big(f.toFixed(1)+' MHz'))],how:'把收音機調到 '+f.toFixed(1)+' MHz，對照電碼表翻譯。'}},
 letters:function(){var w=pick(['FACE','HIDE','CAGE','DEAF','BEAD','CHEF','BADGE'.slice(0,4)==='BADG'?'IDEA':'IDEA','HEAD']);return {d:w.split('').map(function(x){return x.charCodeAt(0)-64}).join(''),items:[doc('單字卡',big(w)),doc('孩子的字母表',big('A＝1，B＝2，C＝3 …')+p('「每個字母都有自己的號碼。」'))],how:'把單字的每個字母換成它在字母表中的順序。'}},
 micro:function(){var d=String(ri(1000,9999));return {d:d,items:[doc('舊郵票',big(d)+p('肉眼看不見的微縮文字。'),{hid:'micro',hint:'右下角有個句點般的小黑點，太小了，需要放大鏡才能看清。'}),item({kind:'lens',name:'放大鏡',desc:'十倍放大，鏡片乾淨。',tool:'lens'})],how:'用放大鏡檢視舊郵票。'}},
 wash:function(){obj('sink');var d=String(ri(1000,9999));return {d:d,items:[item({kind:'cup',name:'骯髒的盤子',body:big(d)+p('盤底燒製的編號。'),hid:'wash',hint:'結了厚厚的油垢，盤底似乎刻了字。用水沖一沖吧。'})],how:'打開洗手檯的水龍頭，把髒盤子拿去沖洗。'}},
 roman:function(){var v=ri(1100,3899),x=v,s='';[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].forEach(function(r){while(x>=r[0]){s+=r[1];x-=r[0]}});
  return {d:String(v),items:[doc('碑文拓印',big(s)),doc('拉丁文課本',p('I＝1　V＝5　X＝10　L＝50')+p('C＝100　D＝500　M＝1000')+p('小的數字寫在大的左邊時，要<b>減去</b>。例如 IX＝9。'))],how:'把羅馬數字換算成阿拉伯數字。'}},
 grid:function(){var g=[],i;for(i=0;i<16;i++)g.push(ri(0,9));var o=shuf(g.map(function(_,i){return i})).slice(0,4);return {d:o.map(function(i){return g[i]}).join(''),items:[doc('座標條',big(o.map(function(i){return 'ABCD'[i%4]+(1+(i>>2))}).join('　'))),doc('數字方格','<table class="grid"><tr><td></td><td>A</td><td>B</td><td>C</td><td>D</td></tr>'+[0,1,2,3].map(function(r){return '<tr><td>'+(r+1)+'</td>'+[0,1,2,3].map(function(k){return '<td><b>'+g[r*4+k]+'</b></td>'}).join('')+'</tr>'}).join('')+'</table>')],how:'依座標條的順序，在數字方格裡查出四個數字。'}},
 master:function(){var all=[],i,s;for(i=0;i<10000;i++){s=String(i).padStart(4,'0');if(new Set(s).size==4)all.push(s)}var d=pick(all),rows=[],C=all;
  var fb=function(a,b){var x=0,y=0;for(var i=0;i<4;i++){if(a[i]==b[i])x++;else if(b.indexOf(a[i])>=0)y++}return x+','+y};
  while(C.length>1){var g,t=0,best=null,bn=1e9;while(t++<14){g=pick(C);if(g==d)continue;var f=fb(g,d),k=C.filter(function(q){return fb(g,q)==f}).length;if(k<bn){bn=k;best=g}}f=fb(best,d);rows.push([best,f]);C=C.filter(function(q){return fb(best,q)==f})}
  L.uniq=(L.uniq||[]).concat(C.length==1&&C[0]==d);
  return {d:d,items:[doc('開鎖嘗試紀錄','<table><tr><td>嘗試</td><td>位置也對</td><td>數字對、位置錯</td></tr>'+rows.map(function(r){var f=r[1].split(',');return '<tr><td><b>'+r[0]+'</b></td><td>'+f[0]+' 個</td><td>'+f[1]+' 個</td></tr>'}).join('')+'</table>'+p('四個數字都不重複。'))],how:'比對每次嘗試的結果，用排除法推出唯一的密碼。'}}
 };

 // ── 各種機關
 var LOCK={
 key:function(a,i){var sp={desk:'desk.d0',cabinet:'cabinet.L',wardrobe:'wardrobe.L'}[a];obj(a);return {obj:a,spot:sp,ans:null,items:[item({kind:'key',name:KEYN[i%3],desc:'握柄上刻著「'+TYPES[a].n+'」。',tool:'key',color:['#c9963a','#c9ced6','#6e6a68'][i%3]})],how:'用鑰匙打開'+L.spots[sp].name+'。',tool:1}},
 vent:function(){obj('vent');return {obj:'vent',spot:'vent.in',items:[item({kind:'driver',name:'螺絲起子',desc:'十字頭，正好適合通風口的螺絲。',tool:'driver'})],how:'用螺絲起子拆下通風口蓋板。',tool:1}},
 shelf:function(){obj('shelf');var s=shuf([0,1,2,3,4,5]).slice(0,4),nm=s.map(function(i){return SPEC[i][0]+'書'});L.scene.special=shuf(s);var pos=['第一','第二','第三','第四'];
  return {obj:'shelf',spot:'shelf.box',ans:s,items:[doc('抽書順序',hard?p('四本發光的書，要依正確順序拉出。')+ul(orderClue(nm,nm,pos)):p('依序拉出這幾本燙金的書：')+big(nm.join(' → ')))],how:'依序拉出書架上的燙金書：'+nm.join('、')+'。'}},
 gclock:function(){obj('gclock');var h=ri(1,12),m=ri(0,11)*5,t=h*60+m,fmt=function(x){x=((x%720)+720)%720;return (Math.floor(x/60)||12)+':'+String(x%60).padStart(2,'0')};
  var a=ri(2,7)*5,b=ri(1,4)*5;return {obj:'gclock',spot:'gclock.in',ans:[h%12,m],items:[doc('時刻備忘',hard?p('列車 <b>'+fmt(t+a+b)+'</b> 發車。他習慣提早 <b>'+b+'</b> 分鐘到月台，從這裡走過去要 <b>'+a+'</b> 分鐘。')+p('他出門的那一刻，就是座鐘該指的時刻。'):p('他最後看錶的時候說：「再過 <b>'+a+'</b> 分鐘，就是 <b>'+fmt(t+a)+'</b>。」')+p('把座鐘撥到他看錶的那一刻。'))],how:'把座鐘調到 '+fmt(t)+'，再拉下拉桿。'}},
 piano:function(){obj('piano');var q=[];while(q.length<5){var x=ri(1,6);if(x!=q[q.length-1])q.push(x)}var N=['','Do','Re','Mi','Fa','Sol','La','Si'];
  return {obj:'piano',spot:'piano.in',ans:q,items:[doc('殘缺的樂譜',big((hard?q.map(function(x){return x+1}):q).join('　'))+p(hard?'「抄譜的人每個音都抄<b>高了一級</b>。彈的時候記得降回來。」':'1＝Do，2＝Re，3＝Mi，依此類推。'))],how:'在鋼琴上依序彈奏 '+q.map(function(x){return N[x]}).join('、')+'。'}},
 fuse:function(){obj('fuse');var b;do{b=ROOMS.map(function(){return R()<.5?1:0})}while(b.indexOf(1)<0||b.indexOf(0)<0);
  return {obj:'fuse',spot:'fuse.in',ans:b,items:[doc('供電說明',(hard?ul(chain(ROOMS,b,'通電','斷電')):p('只有以下房間需要供電，其餘全部關閉：')+big(ROOMS.filter(function(_,i){return b[i]}).join('、')))+p('設定好後，拉下總閘。'))],how:'通電：'+ROOMS.filter(function(_,i){return b[i]}).join('、')+'；其餘關閉，再拉總閘。'}},
 statues:function(){obj('statues');var a=[ri(1,3),ri(0,3),ri(0,3)],st;
  if(hard){var rel=['同一個方向','右手邊的方向','相反的方向','左手邊的方向'];st=ul(['獅望向'+DIRS[a[0]]+'方。','鷹望向獅的'+rel[(a[1]-a[0]+4)%4]+'。','鹿望向鷹的'+rel[(a[2]-a[1]+4)%4]+'。'])}
  else st=big('獅望'+DIRS[a[0]]+'　鷹望'+DIRS[a[1]]+'　鹿望'+DIRS[a[2]]);
  return {obj:'statues',spot:'statues.in',ans:a,items:[doc('石碑拓文',st+p('方位刻在每座雕像的底座上。'))],how:'轉動雕像：'+a.map(function(x,i){return BEASTS[i]+'朝'+DIRS[x]}).join('、')+'。'}},
 candles:function(){obj('candles');var b;do{b=[0,0,0,0,0].map(function(){return R()<.5?1:0})}while(b.indexOf(1)<0||b.indexOf(0)<0);var nm=['第一支','第二支','第三支','第四支','第五支'];
  return {obj:'candles',spot:'candles.in',ans:b,items:[doc('守夜禱文',hard?p('由左到右五支蠟燭。')+ul(chain(nm,b,'點燃','熄滅')):p('由左到右，只點燃：')+big(nm.filter(function(_,i){return b[i]}).join('、'))),item({kind:'match',name:'火柴',desc:'盒子裡還有很多根。',tool:'match'})],need:'match',needMsg:'需要火柴才能點燃蠟燭。',readyMsg:'你拿出火柴，可以點蠟燭了。',how:'用火柴點燃：'+nm.filter(function(_,i){return b[i]}).join('、')+'，其餘保持熄滅。'}},
 valves:function(){obj('valves');var a=[ri(1,5),ri(0,5),ri(0,5)];
  return {obj:'valves',spot:'valves.in',ans:a,items:[doc('壓力規範',(hard?big('甲 ＋ 乙 ＝ '+(a[0]+a[1])+'<br>乙 ＋ 丙 ＝ '+(a[1]+a[2])+'<br>甲 ＋ 丙 ＝ '+(a[0]+a[2])):big('甲 '+a[0]+'　乙 '+a[1]+'　丙 '+a[2]))+p('調整三個壓力表，再拉下拉桿。'))],how:'把壓力調成 甲'+a[0]+'、乙'+a[1]+'、丙'+a[2]+'，再拉下拉桿。'}},
 scale:function(){obj('scale');var t=ri(9,30);return {obj:'scale',spot:'scale.in',ans:t,items:[item({kind:'weight',name:'遺失的砝碼',desc:'刻著「8」，是天平缺少的那一顆。',tool:'weight'})],need:'weight',needMsg:'砝碼少了一顆（8），無法秤重。',readyMsg:'砝碼補齊了。讓兩邊平衡看看。',how:'放上砝碼讓天平平衡，總重為 '+t+'。'}},
 symbols:function(){obj('symbols');var s=shuf([0,1,2,3,4,5]).slice(0,4),nm=s.map(function(i){return SHAPES[i]}),pos=['第一格','第二格','第三格','第四格'];
  return {obj:'symbols',spot:'symbols.in',ans:s,items:[doc('圖騰歌謠',hard?p('盒上只用到 '+nm.slice().sort().join('、')+'，由左到右：')+ul(orderClue(nm,nm,pos)):big(nm.join('　'))+p('由左到右，缺一不可。'))],how:'把圖騰依序轉成 '+nm.join('、')+'，再按下扣鎖。'}},
 slide:function(){obj('slide');var a=[0,1,2,3,4,5,6,7,8],e=8,mv=[],k=n<20?14:24,last=-1;while(k--){var o=[];if(e%3>0)o.push(e-1);if(e%3<2)o.push(e+1);if(e>2)o.push(e-3);if(e<6)o.push(e+3);o=o.filter(function(x){return x!=last});var t=pick(o);a[e]=a[t];a[t]=8;last=e;mv.push(e);e=t}
  L.slide=a;L.slideSol=mv.reverse();return {obj:'slide',spot:'slide.in',ans:[0,1,2,3,4,5,6,7,8],items:[item({kind:'tile',name:'拼圖缺片',desc:'一塊方形木片，邊緣和牆上的畫框吻合。',tool:'tile'})],need:'tile',needMsg:'拼圖少了一塊，動不了。',readyMsg:'缺片裝回去了。點擊空格旁的木片來滑動。',how:'依 1 到 8 的順序排好木片，右下角留空。'}},
 lights:function(){obj('lights');var g=[0,0,0,0,0,0,0,0,0].map(function(){return 1}),s=shuf([0,1,2,3,4,5,6,7,8]).slice(0,n<20?3:5);s.forEach(function(i){lightsPress(g,i)});L.lights=g;L.lightsSol=s;
  return {obj:'lights',spot:'lights.in',ans:[1,1,1,1,1,1,1,1,1],items:[item({kind:'fuseitem',name:'保險絲',desc:'玻璃管保險絲，燈格機關的插槽正好缺一根。',tool:'fuseitem'})],need:'fuseitem',needMsg:'機關沒有電，缺了一根保險絲。',readyMsg:'燈格亮了起來。每按一格，上下左右也會跟著切換。',how:'讓九格全部亮起。'}},
 wires:function(){obj('wires');var o=shuf([0,1,2,3]),C=['紅線','黃線','綠線','藍線'],nm=o.map(function(i){return C[i]}),pos=['A','B','C','D'].map(function(x){return x+'孔'});
  var ans=[];o.forEach(function(w,pt){ans[w]=pt});return {obj:'wires',spot:'wires.in',ans:ans,items:[doc('配線圖',hard?p('四個插孔由上到下為 A、B、C、D。以由上到下為先後：')+ul(orderClue(nm,nm,pos)):big(nm.map(function(x,i){return pos[i][0]+' － '+x}).join('<br>')))],how:'接線：'+nm.map(function(x,i){return x+'接'+pos[i][0]}).join('、')+'。'}}
 };
 function digit(t,lock){var q=D4[t]();var dev={safe:'保險箱',chest:'木箱的轉輪鎖',computer:'電腦',doorpad:'出口的密碼鎖'}[lock];
  q.items.forEach(function(x){if(x.kind=='note')x.tag='與'+dev+'有關'});
  if(lock!='doorpad')obj(lock);return {obj:lock=='doorpad'?'door':lock,spot:{safe:'safe.in',chest:'chest.in',computer:'computer.tray'}[lock]||null,ans:q.d,items:q.items,scene:q.scene,how:q.how+'密碼是 '+q.d+'，輸入'+dev+'。'}}

 // 必備家具
 ['rug','painting','plant','bin'].forEach(obj);obj('window');obj('door');obj('switch');
 c[7].split(' ').forEach(function(r,i){var a=r.split(':'),s=LOCK[a[0]]?LOCK[a[0]](a[1],i):digit(a[1],a[0]);s.type=a[0];s.i=i;s.solved=false;s.ready=!s.need;if(s.spot)L.spots[s.spot].step=i;L.steps.push(s)});
 // 書架若只是裝飾，暗格不可打開
 L.free=[];

 // ── 佈局
 var W=8.6,D=7.4;L.W=W;L.D=D;L.H=3.2;
 var isM=function(m){return Object.keys(L.objs).filter(function(k){return TYPES[k].m==m})};
 var flen=function(){return isM('floor').reduce(function(s,k){return s+TYPES[k].w+.18},0)};
 DECOR[theme].forEach(function(t){if(TYPES[t].m=='top'||flen()+TYPES[t].w<18.2)obj(t)});
 var bigs=isM('top').filter(function(k){return TYPES[k].big}),smalls=isM('top').filter(function(k){return !TYPES[k].big});
 var surf=function(){var o=[];isM('floor').forEach(function(k){(TYPES[k].t||[]).forEach(function(s){o.push({o:k,x:s[0],w:s[1]})})});return o};
 if(!L.objs.desk&&!L.objs.cabinet)obj('sidetable');
 var cap=function(){var s=surf(),b=s.filter(function(q){return q.w>.7}).length;return b>=bigs.length&&s.length>=bigs.length+Math.min(smalls.length,1)};
 ['sidetable','desk'].forEach(function(t){if(!cap()||(surf().length<bigs.length+smalls.length&&flen()<19))obj(t)});
 // 中央圓桌可放一件小物
 obj('table');var S=surf().sort(function(a,b){return b.w-a.w});
 var needTop=['lamp','radio','phone','symbols'];smalls.sort(function(a,b){var f=function(k){return L.steps.some(function(s){return s.obj==k})||(L.scene[k]?1:0)||(k=='lamp'&&/heat/.test(c[7]))?0:1};return f(a)-f(b)});
 L.bad=[];
 bigs.forEach(function(k){var s=S.shift();if(!s||s.w<.7){L.bad.push('no surface '+k);return}L.objs[k].on=s.o;L.objs[k].lx=s.x});
 S.sort(function(a,b){return a.w-b.w});var tb=[[-.24,.1],[.26,-.08]];
 smalls.forEach(function(k){var s=S.shift();if(s){L.objs[k].on=s.o;L.objs[k].lx=s.x}else if(tb.length){var q=tb.shift();L.objs[k].on='table';L.objs[k].lx=q[0];L.objs[k].lz=q[1]}else{var need=L.steps.some(function(s){return s.obj==k});if(need)L.bad.push('no top '+k);delete L.objs[k];Object.keys(L.spots).forEach(function(z){if(L.spots[z].obj==k)delete L.spots[z]})}});
 // 牆段：rot 為面向房內的角度
 var seg=[{a:-W/2+.1,b:W/2-.1,k:'N'},{a:-D/2+1.05,b:D/2-1.05,k:'E'},{a:-D/2+1.05,b:D/2-1.05,k:'W'},{a:-W/2+.1,b:-1.35,k:'S'},{a:1.15,b:W/2-.1,k:'S'}];
 seg.forEach(function(s){s.f=[];s.len=s.b-s.a;s.left=s.len});
 var fl=shuf(isM('floor')).sort(function(a,b){return TYPES[b].w-TYPES[a].w});
 var wseg=seg[1];wseg.winw=2.0; // 東牆中央為窗
 function put(o,s,t,y){var e=TYPES[o.type],d=e.m=='wall'?0:e.d/2+.03;o.y=y||0;
  if(s.k=='N'){o.x=t;o.z=-D/2+d;o.r=0}if(s.k=='S'){o.x=t;o.z=D/2-d;o.r=Math.PI}if(s.k=='E'){o.x=W/2-d;o.z=t;o.r=-Math.PI/2}if(s.k=='W'){o.x=-W/2+d;o.z=t;o.r=Math.PI/2}o.seg=s.k;o.t=t}
 fl.forEach(function(k){var w=TYPES[k].w+.12,tall=TYPES[k].h>1.05;var o=seg.filter(function(s){return s.left>=w&&!(s==wseg&&tall)&&!(k=='bed'&&s.k=='S')}).sort(function(a,b){return b.left-a.left})[0];
  if(!o){L.bad.push('floor '+k);return}o.f.push(k);o.left-=w});
 seg.forEach(function(s){var gap=s.left/(s.f.length+1),x=s.a+gap;s.f=shuf(s.f);s.tall=[];s.f.forEach(function(k){var w=TYPES[k].w+.12;put(L.objs[k],s,x+w/2);if(TYPES[k].h>1.05)s.tall.push([x,x+w]);x+=w+gap})});
 put(L.objs.window,wseg,0,1.75);wseg.tall.push([-1.15,1.15]);
 put(L.objs.door,{k:'S'},0,0);put(L.objs['switch'],{k:'S'},.95,1.35);
 // 掛牆物件放在沒被高家具擋住的區段
 var gaps=[];seg.forEach(function(s){var t=s.tall.sort(function(a,b){return a[0]-b[0]}),x=s.a+.08;t.concat([[s.b-.08,0]]).forEach(function(q){if(q[0]-x>.3)gaps.push({s:s,a:x,left:q[0]-x,f:[]});x=Math.max(x,q[1])})});
 isM('wall').filter(function(k){return ['window','door','switch'].indexOf(k)<0}).sort(function(a,b){return TYPES[b].w-TYPES[a].w}).forEach(function(k){
  var w=TYPES[k].w+.14,g=gaps.filter(function(g){return g.left>=w}).sort(function(a,b){return b.left-a.left})[0];if(!g){L.bad.push('wall '+k);return}g.f.push(k);g.left-=w});
 gaps.forEach(function(g){var gap=g.left/(g.f.length+1),x=g.a+gap;g.f.forEach(function(k){var w=TYPES[k].w+.14;put(L.objs[k],g.s,x+w/2,1.85);x+=w+gap})});
 var flip=R()<.5?1:-1;Object.assign(L.objs.rug,{x:1.25*flip,z:.25,r:0,y:0});Object.assign(L.objs.table,{x:-1.35*flip,z:.1,r:0,y:0});
 // 桌上物件的世界座標
 Object.keys(L.objs).forEach(function(k){var o=L.objs[k];if(!o.on)return;var b=L.objs[o.on],lx=o.lx,lz=o.lz||0;o.x=b.x+lx*Math.cos(b.r)+lz*Math.sin(b.r);o.z=b.z-lx*Math.sin(b.r)+lz*Math.cos(b.r);o.y=TYPES[o.on].h;o.r=b.r});

 // ── 分配道具：每一步至少一件必需品鎖在前一步裡
 var locks={safe:1,chest:1,gclock:1,piano:1,statues:1,fuse:1,valves:1,slide:1,lights:1,wires:1,vent:1,computer:1,candles:1,scale:1,symbols:1,shelf:1};
 var free=shuf(Object.keys(L.spots).filter(function(k){var s=L.spots[k];return s.step==null&&!locks[s.obj]}));
 // 先用一般家具的第一格
 var loot=L.steps.filter(function(s){return s.spot}),fi=0;
 var toFree=function(it){if(fi<free.length)it.at=free[fi++];else L.bad.push('no free spot')};
 L.steps.forEach(function(s,i){s.items.forEach(function(it,j){if(i>0&&j==0)it.at=L.steps[i-1].spot;else toFree(it)});s.itemIds=s.items.map(function(x){return x.id})});
 L.ev=c[3].map(function(e,i){return item({id:'e'+i,kind:e[1],name:e[0],body:p(e[2]),ev:i})});
 toFree(L.ev[0]);var mid=Math.floor((loot.length-1)/2);if(loot.length>1)L.ev[1].at=loot[mid].spot;else toFree(L.ev[1]);L.ev[2].at=loot[loot.length-1].spot;
 var last=L.steps[L.steps.length-1];
 if(last.type!='doorpad'){item({id:'exit',kind:'key',name:'出口鑰匙',desc:'沉甸甸的門鑰匙，標籤寫著「出口」。',tool:'exit',color:'#e2472f'}).at=last.spot}
 else L.objs.door.pad=true;
 // 物件藏著東西但不能動的裝飾鎖具（非本關機關）保持可操作但無內容
 api(L);return L;
}
function lightsPress(g,i){[i,i%3>0?i-1:-1,i%3<2?i+1:-1,i-3,i+3].forEach(function(k){if(k>=0&&k<9)g[k]=1-g[k]})}

function api(L){
 L.inv=function(){return Object.values(L.items).filter(function(i){return i.at=='inv'})};
 L.stepOf=function(o){return L.steps.find(function(s){return s.obj==o&&!s.solved})||null};
 L.lockOf=function(o){return L.steps.find(function(s){return s.obj==o})||null};
 L.toggle=function(id){var s=L.spots[id];if(s.step!=null&&!L.steps[s.step].solved){L.on('locked',s);return false}s.open=!s.open;L.on('spot',s);return true};
 L.solve=function(st){if(st.solved)return;st.solved=true;L.on('solved',st);if(st.spot){L.spots[st.spot].open=true;L.on('spot',L.spots[st.spot])}else{L.exit=true;L.on('exit')}};
 L.enter=function(type,val){var st=L.steps.find(function(s){return s.type==type});if(!st)return false;if(st.solved)return true;if(!st.ready){L.on('msg',st.needMsg);return false}if(JSON.stringify(st.ans)==JSON.stringify(val)){L.solve(st);return true}return false};
 L.take=function(id){var it=L.items[id];if(it.at=='inv'||!it.at||it.at=='gone')return false;if(!L.spots[it.at].open)return false;it.at='inv';L.on('take',it);return true};
 L.drop=function(it){it.at='gone';L.on('inv')};
 L.readable=function(it){return !it.hid||it.rev};
 L.reveal=function(it,m){it.rev=true;L.on('msg',m);L.on('reveal',it)};
 // 對場景物件使用道具。st 為物件狀態（燈是否亮、水是否開）
 L.use=function(id,o,st){var it=L.items[id],k=L.lockOf(o);
  if(it.hid&&!it.rev){
   if(it.hid=='mirror'&&o=='mirror'){L.reveal(it,'鏡子裡的字清楚了。');return true}
   if(it.hid=='heat'&&(o=='lamp'||o=='stove'||o=='candles')){if(!st.on){L.on('msg','這裡還沒有熱度，先把它打開。');return true}L.reveal(it,'紙張受熱，褐色字跡慢慢浮現。');return true}
   if(it.hid=='wash'&&o=='sink'){if(!st.on){L.on('msg','先打開水龍頭。');return true}L.reveal(it,'油垢沖掉了，露出盤底的編號。');return true}
  }
  if(it.tool=='exit'&&o=='door'){L.exit=true;L.drop(it);L.on('exit');return true}
  if(it.tool=='key'){var ks=L.steps.find(function(s){return s.itemIds.indexOf(id)>=0});if(ks.obj==o){L.drop(it);L.solve(ks);return true}if(['desk','cabinet','wardrobe','door','safe','chest'].indexOf(o)>=0){L.on('msg','鑰匙插不進去。');return true}}
  if(it.tool=='driver'&&o=='vent'&&k){L.drop(it);L.solve(k);return true}
  if(k&&k.need&&k.need==it.tool){if(!k.ready){k.ready=true;L.drop(it);L.on('ready',k);L.on('msg',k.readyMsg)}return true}
  return false};
 L.combine=function(a,b){var x=L.items[a],y=L.items[b],f=function(p,q){
   if(p.tool=='battery'&&q.tool=='uv'){q.power=true;q.desc='電池裝好了。打開後，在黑暗中能照出隱形字跡。';L.drop(p);L.on('msg','電池裝進手電筒了。');return true}
   if(p.tool=='lens'&&q.hid=='micro'){if(!q.rev)L.reveal(q,'放大鏡下，黑點原來是一行數字。');return true}
   if(p.pair==q.id){p.body='<p class="big">'+L.steps.find(function(s){return s.itemIds.indexOf(p.id)>=0}).ans+'</p><p>兩半完全吻合。</p>';p.half=0;p.torn=null;p.name='拼好的紙';L.drop(q);L.on('msg','兩張紙拼起來了。');return true}
   return false};return f(x,y)||f(y,x)};
 L.evFound=function(){return L.ev.filter(function(e){return e.at=='inv'}).length};
 // 提示：依目前進度回傳 {level1,level2,level3}
 L.hint=function(){
  var st=L.steps.find(function(s){return !s.solved});
  if(!st){var ex=L.items.exit;var m=L.ev.find(function(e){return e.at!='inv'});if(m)return ['還有證物沒有找到。','去看看「'+L.spots[m.at].name+'」。','「'+m.name+'」就在'+L.spots[m.at].name+'。'];
   if(ex&&ex.at!='inv'&&!L.exit)return ['出口鑰匙已經可以拿了。','去看看「'+L.spots[ex.at].name+'」。','拿走它，用在出口的門上。'];
   return ['證物都齊了，重讀每個人的證詞。','找出哪一句證詞和證物互相矛盾。','翻開案件筆記，先看證物「'+L.ev[CASES[L.n-1][5]].name+'」。']}
  var miss=st.itemIds.map(function(i){return L.items[i]}).find(function(i){return i.at!='inv'&&i.at!='gone'});
  if(miss)return ['線索還不夠，房間裡還有東西沒找到。','再找找「'+L.objName(L.spots[miss.at].obj)+'」附近。','打開「'+L.spots[miss.at].name+'」，拿走'+miss.name+'。'];
  var dn=st.itemIds.map(function(i){return L.items[i]}).filter(function(i){return i.at=='inv'})[0],cut=st.how.indexOf('密碼是');
  return ['現在該處理的是「'+L.objName(st.obj)+'」。',cut>0?st.how.slice(0,cut):dn?'關鍵在背包裡的「'+dn.name+'」，再仔細看一次。':'直接操作它看看。',st.how]};
 L.objName=function(o){return TYPES[o].n};
 L.save=function(){return {n:L.n,sp:Object.keys(L.spots).filter(function(k){return L.spots[k].open}),st:L.steps.map(function(s){return [s.solved?1:0,s.ready?1:0]}),it:Object.values(L.items).map(function(i){return [i.id,i.at,i.rev?1:0,i.power?1:0]}),exit:L.exit,heard:L.heard}};
 L.load=function(d){d.sp.forEach(function(k){if(L.spots[k])L.spots[k].open=true});d.st.forEach(function(x,i){L.steps[i].solved=!!x[0];L.steps[i].ready=!!x[1]});
  d.it.forEach(function(x){var i=L.items[x[0]];if(!i)return;i.rev=!!x[2];i.power=!!x[3];i.at=x[1]});
  Object.values(L.items).forEach(function(i){if(i.pair&&i.at=='inv'&&L.items[i.pair].at=='gone'){i.half=0;i.torn=null;i.name='拼好的紙';i.body='<p class="big">'+L.steps.find(function(s){return s.itemIds.indexOf(i.id)>=0}).ans+'</p>'}});L.exit=d.exit;L.heard=d.heard||{}};
}
